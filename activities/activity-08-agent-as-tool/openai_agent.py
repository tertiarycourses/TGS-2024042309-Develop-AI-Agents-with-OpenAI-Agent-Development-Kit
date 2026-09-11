#!/usr/bin/env python3
"""Learner-safe OpenAI Python activity. Run without --live first."""
import argparse, json, os
from pathlib import Path
HERE=Path(__file__).resolve().parent
p=argparse.ArgumentParser(); p.add_argument("--live",action="store_true"); args=p.parse_args()
if args.live and not os.getenv("OPENAI_API_KEY"): raise SystemExit("Set OPENAI_API_KEY locally; never commit it.")

if not args.live:
 print(json.dumps({"manager":"Customer service","tool":"returns_specialist","owner":"manager","nested_trace":True,"status":"PASS"},indent=2))
else:
 from agents import Agent,Runner
 s=Agent(name="Returns specialist",instructions="Use only the synthetic return policy.")
 m=Agent(name="Customer service",instructions="Use the specialist tool and retain final ownership.",tools=[s.as_tool(tool_name="returns_specialist",tool_description="Explain the synthetic returns policy")])
 print(Runner.run_sync(m,"Explain the synthetic return window",max_turns=4).final_output)
