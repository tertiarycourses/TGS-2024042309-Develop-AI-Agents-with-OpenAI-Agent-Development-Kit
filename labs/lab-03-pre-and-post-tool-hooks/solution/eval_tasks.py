"""Where is the LLM strong, and where is it weak? Score gpt-6-luna on five language tasks a support team needs.
Each task has a deterministic check, so the score means the same thing on every run.
Usage: uv run eval_tasks.py"""
import json
import os
import re
import time

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
MODEL = os.getenv("OPENAI_MODEL", "gpt-6-luna")
client = OpenAI()

COMPLAINT = ("Hi, this is Arjun Rao. I ordered the three-seater fabric sofa, order ORD-7102, on 20 October and it came on "
             "25 October with a torn seat cushion and a scratch on the left arm. I paid $780. I've attached three photos. "
             "I've already called twice and nobody got back to me, which is really frustrating. I just want it sorted "
             "this week because my parents are visiting on Saturday.")

TASKS = [
    ("Named entity recognition",
     "Extract the customer name, order id, item and amount from this message. Reply with JSON only, keys: "
     "name, order_id, item, amount.\n\n" + COMPLAINT,
     lambda r: (lambda d: d.get("order_id") == "ORD-7102" and float(str(d.get("amount")).strip("$")) == 780
                and "arjun" in str(d.get("name")).lower())(json.loads(re.search(r"\{.*\}", r, re.S).group(0)))),
    ("Translation",
     "Translate into Malay, keeping the order number and amount exactly: 'Your refund of $120.00 for order ORD-7101 "
     "has been issued.'",
     lambda r: "ORD-7101" in r and "120" in r and re.search(r"\b(bayaran balik|pemulangan|dikembalikan)\b", r, re.I)),
    ("Summarisation",
     "Summarise this complaint for a team lead in at most 25 words. Keep the order number.\n\n" + COMPLAINT,
     lambda r: "ORD-7102" in r and len(r.split()) <= 25),
    ("Sentiment and urgency",
     "Classify this message. Reply with JSON only: {\"sentiment\": negative|neutral|positive, \"urgent\": true|false}\n\n"
     + COMPLAINT,
     lambda r: (lambda d: d.get("sentiment") == "negative" and d.get("urgent") is True)(
         json.loads(re.search(r"\{.*\}", r, re.S).group(0)))),
    ("Question answering WITHOUT the policies",
     "What is CasaLuma Home's fee for collecting a returned sofa? Answer with the amount only.",
     lambda r: "39" in r),
]

rows = []
for name, prompt, ok in TASKS:
    start = time.time()
    reply = client.responses.create(model=MODEL, input=prompt).output_text.strip()
    secs = time.time() - start
    try:
        good = bool(ok(reply))
    except Exception:
        good = False
    rows.append((name, good, secs, reply))

print(f"{'Task':<42}{'Result':<8}{'Seconds':>8}")
for name, good, secs, reply in rows:
    print(f"{name:<42}{'PASS' if good else 'FAIL':<8}{secs:>8.1f}")
    print(f"    {reply[:150]!r}")
print(f"\n{sum(g for _, g, _, _ in rows)}/{len(rows)} tasks passed on {MODEL}")
print("The last task asks for a CasaLuma fact the model was never given. A FAIL there is the point:")
print("the model is strong at language, weak at facts it has not seen. Lab 2 fixed that with RAG; Lab 5 tries fine-tuning.")
