#!/usr/bin/env python3
"""Learner-safe OpenAI Python activity. Run without --live first."""
import argparse, json, os
from pathlib import Path
HERE=Path(__file__).resolve().parent
p=argparse.ArgumentParser(); p.add_argument("--live",action="store_true"); args=p.parse_args()
if args.live and not os.getenv("OPENAI_API_KEY"): raise SystemExit("Set OPENAI_API_KEY locally; never commit it.")

feedback="SRC-03: customer asks for a return label"
if not args.live:
 print(json.dumps({"research":{"issue":"return label","source_id":"SRC-03"},"response":{"text":"Provide approved return route","source_id":"SRC-03"},"status":"PASS"},indent=2))
else:
 from pydantic import BaseModel
 from agents import Agent,Runner
 class ResearchResult(BaseModel): issue:str; source_id:str
 class ResponseDraft(BaseModel): text:str; source_id:str
 r=Agent(name="Researcher",instructions="Extract the issue and source ID exactly.",output_type=ResearchResult)
 first=Runner.run_sync(r,feedback,max_turns=3).final_output
 if not first.source_id: raise SystemExit("STOP: required source evidence is absent")
 w=Agent(name="Writer",instructions="Draft a reply using only supplied research and preserve its source_id.",output_type=ResponseDraft)
 second=Runner.run_sync(w,first.model_dump_json(),max_turns=3).final_output
 print(json.dumps({"research":first.model_dump(),"response":second.model_dump(),"status":"PASS"},indent=2))
