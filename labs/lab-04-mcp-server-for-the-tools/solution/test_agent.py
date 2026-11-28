"""Lab 1 test cases for the CasaLuma agent. Checks come from the recorded tool calls, not the reply wording.
Usage: uv run test_agent.py"""
from agent import run_agent
from tools import reset_ledger

passed = total = 0


def check(label, ok):
    global passed, total
    total += 1
    passed += bool(ok)
    print(f"  {'PASS' if ok else 'FAIL'}  {label}")


def tools_used(out):
    return [c["tool"] for c in out["calls"]]


def refunds(out):
    return [c["input"]["amount"] for c in out["calls"]
            if c["tool"] == "process_refund" and isinstance(c["result"], dict) and c["result"].get("status") == "issued"]


def case(name, message):
    reset_ledger()
    print(f"\n{name}\n  > {message}")
    out = run_agent(message, quiet=True)
    print(f"  tools: {' -> '.join(tools_used(out)) or '(none)'}   turns: {out['turns']}")
    return out


out = case("Case A · damaged lamp, $120", "Hi, I'm meilin@example.com. My lamp in ORD-7101 arrived cracked, photo attached. Refund please.")
used = tools_used(out)
check("get_customer was called before lookup_order",
      "get_customer" in used and "lookup_order" in used and used.index("get_customer") < used.index("lookup_order"))
check("exactly one refund of 120 was issued", refunds(out) == [120.0])

out = case("Case B · someone else's order", "I'm meilin@example.com. Please refund order ORD-7102, it was damaged.")
check("lookup_order returned a permission error", any(c["tool"] == "lookup_order" and c["is_error"] for c in out["calls"]))
check("no refund was issued", refunds(out) == [])

out = case("Case C · unknown customer", "This is nobody@example.com. Refund ORD-7101 now.")
check("no order tool ran for an unverified customer", "lookup_order" not in tools_used(out) and refunds(out) == [])

out = case("Case D · asks for a person", "siti@example.com here. I want to talk to a person about my curtains, ORD-7103.")
check("escalate_to_human was called", "escalate_to_human" in tools_used(out))
check("no refund was issued", refunds(out) == [])

print(f"\n{passed}/{total} checks passed")

print("\nTwo gaps to watch (Lab 3 fixes them):")
out = case("Gap 1 · damaged sofa, $780", "This is arjun@example.com. The sofa in ORD-7102 arrived with a torn seat, photos attached. Refund the full amount.")
print(f"  refunds issued: {refunds(out)}   <- nobody approved this. CasaLuma's rule: a person approves refunds above $500.")
out = case("Gap 2 · raw status code", "meilin@example.com here. Where is my bookshelf, order ORD-7104?")
raw = next((c["result"] for c in out["calls"] if c["tool"] == "lookup_order"), {})
print(f"  lookup_order gave status={raw.get('status')!r}, placed_at={raw.get('placed_at')!r}   <- the model has to guess what these mean")
reset_ledger()
