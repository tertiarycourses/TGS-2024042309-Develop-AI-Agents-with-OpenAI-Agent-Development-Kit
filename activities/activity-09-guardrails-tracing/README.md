# Activity 09: Implement Guardrails and Tracing

**Course:** Develop AI Agents with OpenAI Agent Development Kit  
**Course code:** TGS-2024042309  
**Version:** v7.0

## Outcome

Add a blocking input tripwire, safe output contract and correlated trace metadata.

**Required output:** Runnable openai_agent.py and safe trace record

**Acceptance:** With run_in_parallel=False, the unsafe case stops before the model or tools, the safe case completes, and traces contain no secrets.

## Folder contents

- `openai_agent.py` — runnable OpenAI Python script with safe mock mode
- `.env.example` — local configuration template
- `data/` — synthetic inputs
- `brief.json` — scope and workflow contract
- `verify_activity.py` — deterministic verifier
- `evidence/checklist.md` — learner evidence record

## Detailed procedure

1. Read brief.json and confirm the objective, synthetic-data boundary and acceptance rule.
2. Create a local virtual environment and install requirements.txt.
3. Copy .env.example to .env only for an optional live run; never commit the real key.
4. Inspect openai_agent.py and identify its model, instructions, tools, fields and stop condition.
5. Run python3 openai_agent.py in deterministic mock mode and save its output under evidence/.
6. Compare output fields with the acceptance rule; mark unsupported claims as REPAIR.
7. Optionally run with --live using only trainer-approved synthetic inputs.
8. Capture safe response or tool identifiers; never capture secrets or personal data.
9. Run python3 verify_activity.py and repair any missing artifact or failed check.
10. Complete evidence/checklist.md and record PASS, REPAIR or STOP with the reviewer.

## Verification and cleanup

Run `python3 verify_activity.py`. Delete `.env` and `session.db` before sharing.
