"""CasaLuma's four support tools as an MCP server (stdio). Any MCP client can use them: the OpenAI Agents SDK,
LangChain, Claude Desktop, Cursor. Uses the MCP Python SDK v2 (MCPServer).
Run on its own: uv run mcp_server.py   (it then waits for an MCP client on stdin/stdout)"""
from mcp.server.mcpserver import MCPServer
from mcp.types import ToolAnnotations

import tools

mcp = MCPServer("casaluma-support", instructions="CasaLuma Home's customer support tools. Verify the customer first.")

READ_ONLY = ToolAnnotations(readOnlyHint=True)
MONEY = ToolAnnotations(readOnlyHint=False, destructiveHint=True, idempotentHint=False)


@mcp.tool(annotations=READ_ONLY)
def get_customer(email: str) -> dict:
    """Verify a customer by email address. Call this before any order tool."""
    return tools.run_tool("get_customer", {"email": email})[0]


@mcp.tool(annotations=READ_ONLY)
def lookup_order(order_id: str, customer_id: str) -> dict:
    """Look up one order for a verified customer: item, amount, status, damage photo and ETA."""
    return tools.run_tool("lookup_order", {"order_id": order_id, "customer_id": customer_id})[0]


REFUND_LIMIT = 500.0


@mcp.tool(annotations=MONEY)
def process_refund(order_id: str, amount: float, reason: str) -> dict:
    """Refund an order to the original payment method. Use only when policy allows a refund."""
    # Server-side guard: every client (OpenAI Agents SDK, LangChain, Claude Desktop) gets the same rule,
    # even a client that has no pre_tool_use hook of its own.
    total = tools.refunded_so_far(order_id.strip().upper()) + float(amount)
    if total > REFUND_LIMIT:
        return {"is_error": True, "errorCategory": "permission", "isRetryable": False,
                "message": f"Policy: refunds above ${REFUND_LIMIT:.0f} need human approval. "
                           f"Call escalate_to_human with refund_amount={amount} instead."}
    return tools.run_tool("process_refund", {"order_id": order_id, "amount": amount, "reason": reason})[0]


@mcp.tool()
def escalate_to_human(customer_id: str, root_cause: str, recommended_action: str,
                      refund_amount: float, order_ids: list[str]) -> dict:
    """Hand the case to a human agent. The human cannot see this chat, so pass every fact they need."""
    return tools.run_tool("escalate_to_human", {"customer_id": customer_id, "root_cause": root_cause,
                                                "recommended_action": recommended_action,
                                                "refund_amount": refund_amount, "order_ids": order_ids})[0]


if __name__ == "__main__":
    mcp.run("stdio")
