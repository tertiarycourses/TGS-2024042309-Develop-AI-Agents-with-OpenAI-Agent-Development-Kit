"""Generate MORE fine-tuning examples from the policies with gpt-6-luna (synthetic data generation).
Writes finetune/generated.jsonl. Review it before you add any of it to training.jsonl.
Usage: uv run gen_training_data.py"""
import json
import os

from dotenv import load_dotenv
from openai import OpenAI
from pydantic import BaseModel

from rag import chunk_policies

load_dotenv()
MODEL = os.getenv("OPENAI_MODEL", "gpt-6-luna")
SYSTEM = ("You are Luma, CasaLuma Home's policy assistant. Answer questions about CasaLuma's policies in one to three "
          "sentences, in SGD. If a question is not covered by CasaLuma's policies, say so and offer to pass it to a colleague.")


class QA(BaseModel):
    question: str
    answer: str


class QAList(BaseModel):
    pairs: list[QA]


client = OpenAI()
rows = []
for chunk in chunk_policies():
    resp = client.responses.parse(
        model=MODEL, text_format=QAList,
        input=("Write 3 different questions a CasaLuma customer might ask that this policy section answers, each with "
               "a 1-3 sentence answer that uses ONLY facts from the section. Vary the wording; one question should "
               f"describe a situation rather than ask directly.\n\nPolicy section:\n{chunk['text']}"))
    for qa in resp.output_parsed.pairs:
        rows.append({"messages": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": qa.question},
                                  {"role": "assistant", "content": qa.answer}]})
    print(f"  {chunk['id']}: {len(resp.output_parsed.pairs)} pairs")

with open("finetune/generated.jsonl", "w") as f:
    f.writelines(json.dumps(r) + "\n" for r in rows)
print(f"Wrote {len(rows)} examples to finetune/generated.jsonl. Read them before you train on them.")
