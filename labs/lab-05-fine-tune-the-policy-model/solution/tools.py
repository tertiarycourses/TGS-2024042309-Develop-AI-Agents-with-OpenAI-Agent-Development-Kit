"""CasaLuma Home's four support tools. Every tool reads backend.json; refunds are recorded in ledger.json."""
import json
import uuid
from pathlib import Path

from agents import function_tool

HERE = Path(__file__).parent
BACKEND = HERE / "backend.json"
LEDGER = HERE / "ledger.json"


class ToolFailure(Exception):
    """A tool failed in a way the model should read and act on."""

    def __init__(self, error_category: str, message: str, is_retryable: bool = False):
        super().__init__(message)
        self.error_category = error_category
        self.is_retryable = is_retryable
        self.message = message

    def as_dict(self) -> dict:
        return {"is_error": True, "errorCategory": self.error_category,
                "isRetryable": self.is_retryable, "message": self.message}


def _data() -> dict:
    return json.loads(BACKEND.read_text())


def _ledger() -> dict:
    return json.loads(LEDGER.read_text()) if LEDGER.exists() else {"refunds": []}


def reset_ledger() -> None:
    """Forget every refund issued so far (tests call this before each case)."""
    LEDGER.write_text(json.dumps({"refunds": []}, indent=2))


def refunded_so_far(order_id: str) -> float:
    return round(sum(r["amount"] for r in _ledger()["refunds"] if r["order_id"] == order_id), 2)


# ---- the four tools as plain functions -------------------------------------------------------

def get_customer(email: str) -> dict:
    """Verify a customer by email. Call this first, before any order tool."""
    for c in _data()["customers"].values():
        if c["email"].lower() == email.strip().lower():
            return {k: c[k] for k in ("customer_id", "name", "email", "tier")}
    raise ToolFailure("not_found", f"No customer with email {email}.")


def lookup_order(order_id: str, customer_id: str) -> dict:
    """Return one order exactly as stored. The order must belong to the verified customer."""
    order = _data()["orders"].get(order_id.strip().upper())
    if order is None:
        raise ToolFailure("not_found", f"No order {order_id}.")
    if order["customer_id"] != customer_id:
        raise ToolFailure("permission", f"Order {order_id} does not belong to customer {customer_id}.")
    return dict(order)


def process_refund(order_id: str, amount: float, reason: str) -> dict:
    """Issue a refund to the original payment method for an order."""
    order = _data()["orders"].get(order_id.strip().upper())
    if order is None:
        raise ToolFailure("not_found", f"No order {order_id}.")
    if amount <= 0:
        raise ToolFailure("validation", "Refund amount must be more than 0.")
    left = round(order["amount"] - refunded_so_far(order["order_id"]), 2)
    if amount > left:
        raise ToolFailure("validation", f"Refund {amount} is more than the {left} still refundable on {order_id}.")
    refund = {"refund_id": "RF-" + uuid.uuid4().hex[:6].upper(), "order_id": order["order_id"],
              "amount": round(float(amount), 2), "status": "issued", "reason": reason}
    ledger = _ledger()
    ledger["refunds"].append(refund)
    LEDGER.write_text(json.dumps(ledger, indent=2))
    return {k: refund[k] for k in ("refund_id", "order_id", "amount", "status")}


def escalate_to_human(customer_id: str, root_cause: str, recommended_action: str,
                      refund_amount: float, order_ids: list[str]) -> dict:
    """Hand the case to a human agent, who cannot see this chat."""
    return {"ticket_id": "TKT-" + uuid.uuid4().hex[:6].upper(), "status": "queued",
            "customer_id": customer_id, "root_cause": root_cause,
            "recommended_action": recommended_action, "refund_amount": refund_amount,
            "order_ids": order_ids}


FUNCTIONS = {f.__name__: f for f in (get_customer, lookup_order, process_refund, escalate_to_human)}


def run_tool(name: str, args: dict) -> tuple[dict, bool]:
    """Call one tool by name. Returns (result, is_error); a ToolFailure becomes a structured error."""
    try:
        return FUNCTIONS[name](**args), False
    except ToolFailure as e:
        return e.as_dict(), True


# ---- the same four tools as OpenAI Agents SDK function tools --------------------------------
# Each returns JSON text. The docstring is the description the model reads when it picks a tool.

def _json(name: str, args: dict) -> str:
    result, _ = run_tool(name, args)
    return json.dumps(result)


@function_tool(name_override="get_customer")
def get_customer_tool(email: str) -> str:
    """Verify a customer by email address. Call this before any order tool.

    Args:
        email: The customer's email address.
    """
    return _json("get_customer", {"email": email})


@function_tool(name_override="lookup_order")
def lookup_order_tool(order_id: str, customer_id: str) -> str:
    """Look up one order for a verified customer: item, amount, status, damage photo and ETA.

    Args:
        order_id: The order number, for example ORD-7101.
        customer_id: The customer_id returned by get_customer.
    """
    return _json("lookup_order", {"order_id": order_id, "customer_id": customer_id})


@function_tool(name_override="process_refund")
def process_refund_tool(order_id: str, amount: float, reason: str) -> str:
    """Refund an order to the original payment method. Use only when policy allows a refund.

    Args:
        order_id: The order to refund.
        amount: The refund amount in SGD.
        reason: Why the refund is due, in one sentence.
    """
    return _json("process_refund", {"order_id": order_id, "amount": amount, "reason": reason})


@function_tool(name_override="escalate_to_human")
def escalate_to_human_tool(customer_id: str, root_cause: str, recommended_action: str,
                           refund_amount: float, order_ids: list[str]) -> str:
    """Hand the case to a human agent. The human cannot see this chat, so pass every fact they need.

    Args:
        customer_id: The verified customer_id, or "unknown".
        root_cause: What went wrong, in one sentence.
        recommended_action: What the human should do next.
        refund_amount: The refund the human should approve in SGD, or 0 if none.
        order_ids: The order numbers involved.
    """
    return _json("escalate_to_human", {"customer_id": customer_id, "root_cause": root_cause,
                                       "recommended_action": recommended_action,
                                       "refund_amount": refund_amount, "order_ids": order_ids})


@function_tool(name_override="search_policies")
def search_policies_tool(query: str) -> str:
    """Search CasaLuma's company policies (returns, refunds, delivery, warranty, price match, CasaLuma Club,
    assembly, privacy). Use it for any policy question. Returns the closest policy sections with their source.

    Args:
        query: The customer's policy question, in plain words.
    """
    from rag import search_policies   # imported here so Lab 1 still runs without a vector database
    return json.dumps({"results": search_policies(query)})


TOOLS = [get_customer_tool, lookup_order_tool, process_refund_tool, escalate_to_human_tool, search_policies_tool]
