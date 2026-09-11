#!/usr/bin/env python3
import json,subprocess,sys
from pathlib import Path
r=Path(__file__).parent; required=["README.md","README.pdf","brief.json",".env.example","requirements.txt","openai_agent.py","data/chunks.json","evidence/checklist.md"]; missing=[x for x in required if not (r/x).exists()]; p=subprocess.run([sys.executable,str(r/"openai_agent.py")],capture_output=True,text=True); ok=not missing and p.returncode==0; print(json.dumps({"status":"PASS" if ok else "FAIL","missing":missing,"script_returncode":p.returncode,"stdout":p.stdout[:1200]},indent=2)); raise SystemExit(0 if ok else 1)
