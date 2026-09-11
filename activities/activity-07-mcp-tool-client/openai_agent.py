#!/usr/bin/env python3
"""Learner-safe OpenAI Python activity. Run without --live first."""
import argparse, json, os
from pathlib import Path
HERE=Path(__file__).resolve().parent
p=argparse.ArgumentParser(); p.add_argument("--live",action="store_true"); args=p.parse_args()
if args.live and not os.getenv("OPENAI_API_KEY"): raise SystemExit("Set OPENAI_API_KEY locally; never commit it.")

request={"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
response={"jsonrpc":"2.0","id":1,"result":{"tools":[{"name":"inventory_lookup","mode":"read"},{"name":"inventory_update","mode":"write"}]}}
allowed=[t for t in response["result"]["tools"] if t["mode"]=="read"]
approval={"inventory_lookup":{"required":True,"decision":"approved for synthetic read"},"inventory_update":{"required":True,"decision":"rejected: write is outside scope"}}
print(json.dumps({"initialization":{"protocol_version":"negotiated by the MCP client","capability_check":"required"},"request":request,"response":response,"call_id_matched":request["id"]==response["id"],"allowed_tools":allowed,"blocked":["inventory_update"],"approval":approval,"status":"PASS"},indent=2))
# Live extension: use agents.mcp.MCPServerStdio only with a trainer-approved local server.
