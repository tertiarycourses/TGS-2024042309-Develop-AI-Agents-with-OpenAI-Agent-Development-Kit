"""Word embeddings in one screen: embed a few words and phrases, then print their cosine similarities.
Usage: uv run similarity.py"""
import math

from rag import embed, search_policies

WORDS = ["sofa", "couch", "lamp", "refund", "money back", "delivery"]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))


vecs = embed(WORDS)
print(f"Each word became a vector of {len(vecs[0])} numbers.\n")
print(" " * 12 + "".join(f"{w:>11}" for w in WORDS))
for w, a in zip(WORDS, vecs):
    print(f"{w:>12}" + "".join(f"{cosine(a, b):>11.2f}" for b in vecs))

print("\nClosest policy chunks for: 'can I send back a couch I don't like?'")
for hit in search_policies("can I send back a couch I don't like?"):
    print(f"  {hit['score']:.3f}  {hit['source']}#{hit['section']}")
