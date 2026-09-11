#!/usr/bin/env python3
"""Learner-safe OpenAI Python activity. Run without --live first."""
import argparse, json, os
from pathlib import Path
HERE=Path(__file__).resolve().parent
p=argparse.ArgumentParser(); p.add_argument("--live",action="store_true"); args=p.parse_args()
if args.live and not os.getenv("OPENAI_API_KEY"): raise SystemExit("Set OPENAI_API_KEY locally; never commit it.")

ORDERS={"DEMO-104":"packed","DEMO-205":"delivered"}
if not args.live:
 print(json.dumps({"session_id":"learner-demo","order_id":"DEMO-104","status":ORDERS["DEMO-104"]},indent=2))
else:
 from agents import Agent,Runner,SQLiteSession
 from agents.decorators import tool
 @tool
 def order_status(order_id:str)->str:
  """Return status for a synthetic order identifier."""
  return ORDERS.get(order_id,"not_found")
 a=Agent(name="Order helper",instructions="Use only synthetic order data.",tools=[order_status])
 s=SQLiteSession("learner-demo",HERE/"session.db")
 print(Runner.run_sync(a,"Check DEMO-104",session=s,max_turns=3).final_output)
 print(Runner.run_sync(a,"Summarise that status",session=s,max_turns=3).final_output)
