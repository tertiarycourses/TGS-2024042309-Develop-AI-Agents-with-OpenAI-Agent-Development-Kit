"""Talk to the MCP server directly, with no model: list its tools, then call them on five use cases.
Usage: uv run check_mcp.py"""
import asyncio
import json
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

from tools import reset_ledger

SERVER = StdioServerParameters(command=sys.executable, args=["mcp_server.py"])

USE_CASES = [
    ("Verify a customer", "get_customer", {"email": "siti@example.com"}),
    ("Look up her own order", "lookup_order", {"order_id": "ORD-7103", "customer_id": "C-2003"}),
    ("Look up someone else's order (must fail)", "lookup_order", {"order_id": "ORD-7102", "customer_id": "C-2003"}),
    ("Refund more than the order is worth (must fail)", "process_refund",
     {"order_id": "ORD-7103", "amount": 500, "reason": "test"}),
    ("Escalate to a person", "escalate_to_human",
     {"customer_id": "C-2003", "root_cause": "Curtains faded after two weeks.", "recommended_action": "Check warranty.",
      "refund_amount": 0, "order_ids": ["ORD-7103"]}),
]


async def main():
    reset_ledger()
    async with stdio_client(SERVER) as (read, write):
        async with ClientSession(read, write) as session:
            info = await session.initialize()
            print(f"Connected to {info.server_info.name} (MCP protocol {info.protocol_version})\n")
            listed = await session.list_tools()
            for t in listed.tools:
                hints = t.annotations.model_dump(exclude_none=True) if t.annotations else {}
                print(f"  tool {t.name:<18} {hints}  {t.description.splitlines()[0]}")
            print()
            for label, name, args in USE_CASES:
                res = await session.call_tool(name, args)
                data = res.structured_content or json.loads(res.content[0].text)
                data = data.get("result", data)
                flag = "ERROR" if data.get("is_error") else "ok   "
                print(f"  {flag} {label}\n        {name}({args}) -> {json.dumps(data)[:150]}")


asyncio.run(main())
