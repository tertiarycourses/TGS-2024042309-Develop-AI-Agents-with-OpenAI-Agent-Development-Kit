"""Check the fine-tuning data before you pay to train on it.
Usage: uv run check_data.py"""
import json
from pathlib import Path

DATA = Path("finetune")
problems = 0
for name in ("training.jsonl", "validation.jsonl"):
    rows = [json.loads(line) for line in (DATA / name).read_text().splitlines() if line.strip()]
    chars = 0
    for i, row in enumerate(rows, 1):
        roles = [m["role"] for m in row.get("messages", [])]
        if roles != ["system", "user", "assistant"]:
            print(f"  {name} line {i}: roles are {roles}, expected system, user, assistant")
            problems += 1
        chars += sum(len(m["content"]) for m in row["messages"])
    print(f"{name}: {len(rows)} examples, about {chars // 4:,} tokens per epoch")
    if name == "training.jsonl" and len(rows) < 10:
        print("  OpenAI needs at least 10 training examples")
        problems += 1

train_q = {json.loads(l)["messages"][1]["content"] for l in (DATA / "training.jsonl").read_text().splitlines()}
evals = json.loads((DATA / "eval_questions.json").read_text())
leaks = [e["question"] for e in evals if e["question"] in train_q]
print(f"eval_questions.json: {len(evals)} held-out questions, {len(leaks)} also in the training data")
problems += len(leaks)
print("OK: ready to fine-tune" if problems == 0 else f"{problems} problem(s): fix them before fine-tuning")
