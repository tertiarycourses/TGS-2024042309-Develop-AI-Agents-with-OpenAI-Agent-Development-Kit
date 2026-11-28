"""Evaluate three ways to answer policy questions on the 15 held-out questions (never trained on):
  A  base model, no RAG             (gpt-4.1-mini before fine-tuning)
  B  fine-tuned model, no RAG       (the second chatbot)
  C  RAG agent                      (gpt-6-luna + search_policies over Chroma, the first chatbot)
A question scores 1 when the reply contains every required fact. Usage: uv run compare.py"""
import asyncio
import json
import re
import time
from pathlib import Path

from agents import Runner

import agent as rag_agent
from fine_tune import BASE_MODEL
from policy_bot import fine_tuned_id, make_agent

QUESTIONS = json.loads(Path("finetune/eval_questions.json").read_text())


def correct(reply: str, must: list[str]) -> bool:
    return all(re.search(rf"\b({m})\b", reply, re.I) for m in must)


async def score(name, answer):
    hits, secs, rows = 0, 0.0, []
    for q in QUESTIONS:
        start = time.time()
        reply = await answer(q["question"])
        secs += time.time() - start
        ok = correct(reply, q["must_contain"])
        hits += ok
        rows.append(ok)
    return name, hits, secs / len(QUESTIONS), rows


async def main():
    base, tuned = make_agent(BASE_MODEL, "base"), make_agent(fine_tuned_id(), "fine-tuned")

    async def ask(agent, q):
        return str((await Runner.run(agent, q)).final_output)

    async def ask_rag(q):
        return (await rag_agent.run_agent_async(q, quiet=True))["text"]

    await rag_agent.connect()
    try:
        results = [await score("A  base model, no RAG", lambda q: ask(base, q)),
                   await score("B  fine-tuned, no RAG", lambda q: ask(tuned, q)),
                   await score("C  RAG agent (Chroma)", ask_rag)]
    finally:
        await rag_agent.disconnect()

    print(f"{'Question':<62}" + "".join(f"{r[0][:2]:>4}" for r in results))
    for i, q in enumerate(QUESTIONS):
        print(f"{q['question'][:60]:<62}" + "".join(f"{'✓' if r[3][i] else '·':>4}" for r in results))
    print()
    for name, hits, avg, _ in results:
        print(f"{name:<26} {hits:>2}/{len(QUESTIONS)} correct   {avg:5.1f} s per answer")


asyncio.run(main())
