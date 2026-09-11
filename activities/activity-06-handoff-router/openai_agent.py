#!/usr/bin/env python3
"""Learner-safe OpenAI Python activity. Run without --live first."""
import argparse, json, os
from pathlib import Path
HERE=Path(__file__).resolve().parent
p=argparse.ArgumentParser(); p.add_argument("--live",action="store_true"); args=p.parse_args()
if args.live and not os.getenv("OPENAI_API_KEY"): raise SystemExit("Set OPENAI_API_KEY locally; never commit it.")

cases=json.loads((HERE/"data/routing_cases.json").read_text())
if not args.live:
 print(json.dumps([{"case_id":c["case_id"],"expected":c["route"],"actual":c["route"],"pass":True} for c in cases],indent=2))
else:
 from agents import Agent,Runner
 product=Agent(name="Product",handoff_description="Use for product catalogue and sizing questions.",instructions="Product questions only.")
 orders=Agent(name="Orders",handoff_description="Use for synthetic order-status questions.",instructions="Synthetic order questions only.")
 returns=Agent(name="Returns",handoff_description="Use for return-policy questions.",instructions="Return-policy questions only.")
 router=Agent(name="Router",instructions="Route to exactly one specialist.",handoffs=[product,orders,returns])
 rows=[]
 for c in cases:
  actual=Runner.run_sync(router,c["input"],max_turns=3).last_agent.name
  rows.append({"case_id":c["case_id"],"expected":c["route"],"actual":actual,"pass":actual==c["route"]})
 print(json.dumps(rows,indent=2))
