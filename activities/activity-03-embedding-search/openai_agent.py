#!/usr/bin/env python3
"""Learner-safe OpenAI Python activity. Run without --live first."""
import argparse, json, os
from pathlib import Path
HERE=Path(__file__).resolve().parent
p=argparse.ArgumentParser(); p.add_argument("--live",action="store_true"); args=p.parse_args()
if args.live and not os.getenv("OPENAI_API_KEY"): raise SystemExit("Set OPENAI_API_KEY locally; never commit it.")

import math,hashlib
chunks=json.loads((HERE/"data/chunks.json").read_text())
def mv(t): return [b/255 for b in hashlib.sha256(t.encode()).digest()[:16]]
def cos(a,b): return sum(x*y for x,y in zip(a,b))/(math.sqrt(sum(x*x for x in a))*math.sqrt(sum(y*y for y in b)))
if args.live:
 from openai import OpenAI
 v=[x.embedding for x in OpenAI().embeddings.create(model="text-embedding-3-small",input=[c["text"] for c in chunks]+["How do returns work?"]).data]
else:
 v=[mv(c["text"]) for c in chunks]+[mv("How do returns work?")]
print(json.dumps(sorted([(round(cos(x,v[-1]),4),c["source_id"]) for c,x in zip(chunks,v[:-1])],reverse=True)[:3],indent=2))
