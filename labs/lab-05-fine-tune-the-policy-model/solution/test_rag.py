"""Lab 2 RAG test cases. Part 1 measures retrieval alone (no chat model). Part 2 runs the chatbot.
Usage: uv run test_rag.py"""
import re

from agent import run_agent
from rag import search_policies

CASES = [
    # (question, policy file that must be retrieved, a fact the reply must contain)
    ("How many days do I have to return an unused rug I changed my mind about?", "returns-and-refunds", r"\b30\b"),
    ("Is delivery free if my order comes to $120?", "delivery", r"\$?15\b"),
    ("How long is the warranty on the mattress springs?", "warranty", r"\b10\b"),
    ("Can I return a mattress after I've broken the hygiene seal?", "returns-and-refunds", r"\b(not|cannot|can't|unable)\b"),
    ("How much do you charge to assemble a bookshelf?", "assembly-and-installation", r"\$?49\b"),
]
OUT_OF_SCOPE = "Do you offer a trade-in programme for old electric scooters?"

passed = total = 0


def check(label, ok):
    global passed, total
    total += 1
    passed += bool(ok)
    print(f"  {'PASS' if ok else 'FAIL'}  {label}")


print("Part 1 · retrieval only: is the right policy in the top 3 chunks?")
for q, src, _ in CASES:
    hits = search_policies(q)
    print(f"  {q[:60]:<60} -> {', '.join(h['source'] + ' ' + str(h['score']) for h in hits)}")
    check(f"{src} retrieved", any(h["source"] == src for h in hits))

print("\nPart 2 · the chatbot answers from the policies, with a citation")
for q, src, fact in CASES:
    out = run_agent(q, quiet=True)
    print(f"\n  > {q}\n  < {out['text'][:240]}")
    check("search_policies was called", any(c["tool"] == "search_policies" for c in out["calls"]))
    check(f"reply states the policy fact ({fact})", re.search(fact, out["text"], re.I))
    check(f"reply cites [{src}#...]", f"{src}#" in out["text"])

out = run_agent(OUT_OF_SCOPE, quiet=True)
print(f"\n  > {OUT_OF_SCOPE}\n  < {out['text'][:240]}")
check("out of scope: no invented price or time limit", not re.search(r"\$\d|\b\d+ (days|months|years)\b", out["text"]))
check("out of scope: says the policies don't cover it",
      re.search(r"\b(not|couldn't|could not|don't|do not|no )\b", out["text"], re.I))

print(f"\n{passed}/{total} checks passed")
