#!/usr/bin/env python3
"""Learner-safe OpenAI Python activity. Run without --live first."""
import argparse, json, os
from pathlib import Path
HERE=Path(__file__).resolve().parent
p=argparse.ArgumentParser(); p.add_argument("--live",action="store_true"); args=p.parse_args()
if args.live and not os.getenv("OPENAI_API_KEY"): raise SystemExit("Set OPENAI_API_KEY locally; never commit it.")

from pydantic import BaseModel
class Triage(BaseModel): category:str; priority:int; rationale:str
if not args.live:
 print(Triage(category="returns",priority=2,rationale="Synthetic return request").model_dump_json(indent=2))
else:
 from agents import Agent,Runner
 a=Agent(name="Support triage",instructions="Classify only; do not contact customers.",output_type=Triage)
 result=Runner.run_sync(a,"I need to return synthetic order DEMO-104",max_turns=3)
 usage=result.context_wrapper.usage
 print(json.dumps({"final_output":result.final_output.model_dump(),"new_item_types":[type(item).__name__ for item in result.new_items],"usage":{"requests":usage.requests,"input_tokens":usage.input_tokens,"output_tokens":usage.output_tokens,"total_tokens":usage.total_tokens}},indent=2))
