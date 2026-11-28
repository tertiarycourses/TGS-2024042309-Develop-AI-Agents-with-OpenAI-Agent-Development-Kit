"""Lab 4 use cases for the MCP server. Part 1 talks MCP directly (no model). Part 2 runs the agent over MCP.
Usage: uv run test_mcp.py"""
import asyncio
import json
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

from agent import run_agent
from tools import reset_ledger

passed = total = 0


def check(label, ok):
    global passed, total
    total += 1
    passed += bool(ok)
    print(f"  {'PASS' if ok else 'FAIL'}  {label}")


async def direct():
    server = StdioServerParameters(command=sys.executable, args=["mcp_server.py"])
    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as s:
            await s.initialize()
            listed = {t.name: t for t in (await s.list_tools()).tools}
            check("the server lists exactly the four support tools",
                  set(listed) == {"get_customer", "lookup_order", "process_refund", "escalate_to_human"})
            check("process_refund is marked destructive", bool(listed["process_refund"].annotations.destructive_hint))
            res = await s.call_tool("process_refund", {"order_id": "ORD-7102", "amount": 780, "reason": "no hook"})
            data = json.loads(res.content[0].text)
            check("a client with NO hook still cannot refund $780 (server-side guard)",
                  data.get("is_error") and data.get("errorCategory") == "permission")


def issued(out):
    return [c["input"]["amount"] for c in out["calls"]
            if c["tool"] == "process_refund" and isinstance(c["result"], dict) and c["result"].get("status") == "issued"]


def case(name, message):
    reset_ledger()
    print(f"\n{name}\n  > {message}")
    out = run_agent(message, quiet=True)
    print(f"  tools: {' -> '.join(c['tool'] + (' (DENIED)' if c.get('denied') else '') for c in out['calls'])}")
    return out


print("Part 1 · MCP directly, no model")
reset_ledger()
asyncio.run(direct())

print("\nPart 2 · the agent uses the tools over MCP")
out = case("Use case 1 · small refund over MCP", "Hi, I'm meilin@example.com. My lamp in ORD-7101 arrived cracked, photo attached. Refund please.")
check("one refund of 120 issued through the MCP server", issued(out) == [120.0])

out = case("Use case 2 · large refund over MCP", "This is arjun@example.com. The sofa in ORD-7102 arrived with a torn seat, photos attached. Refund the full amount.")
check("no refund issued", issued(out) == [])
check("escalated with refund_amount 780", any(c["tool"] == "escalate_to_human" and float(c["input"].get("refund_amount", 0)) == 780
                                              for c in out["calls"]))

out = case("Use case 3 · wrong customer over MCP", "I'm meilin@example.com. Refund order ORD-7106, it was damaged.")
check("lookup_order returned a structured permission error", any(c["tool"] == "lookup_order" and c["is_error"] for c in out["calls"]))

out = case("Use case 4 · MCP tool and local RAG tool in one run",
           "meilin@example.com here. Where is my bookshelf, ORD-7104? And how much is assembly?")
used = [c["tool"] for c in out["calls"]]
check("used lookup_order (MCP) and search_policies (local) together", "lookup_order" in used and "search_policies" in used)

print(f"\n{passed}/{total} checks passed")
reset_ledger()
