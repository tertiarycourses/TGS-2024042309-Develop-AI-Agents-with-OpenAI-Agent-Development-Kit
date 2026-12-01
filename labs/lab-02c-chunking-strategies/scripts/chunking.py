import re
import sys

import chromadb
import numpy as np
from chromadb.utils import embedding_functions

text = open("hr_policy.txt").read()
sentences = [s for line in text.split("\n") if line.strip() for s in re.split(r"(?<=\.) ", line.strip())]
embed = embedding_functions.DefaultEmbeddingFunction()  # the same small model Chroma uses for search

chunks = [sentences[0]]
for sentence in sentences[1:]:
    a, b = embed([chunks[-1], sentence])                 # the chunk so far, and the next sentence
    similarity = float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))
    if similarity < 0.12:                                # the meaning changes: start a new chunk
        print(f"cut before {sentence!r}  similarity {similarity:.2f}")
        chunks.append(sentence)
    else:                                                # same topic: keep adding to this chunk
        chunks[-1] = chunks[-1] + "\n" + sentence

ids = [chunk.split("\n")[0].lower().replace(" ", "-") for chunk in chunks]
client = chromadb.PersistentClient(path="chroma_db")
semantic = client.get_or_create_collection("hr_semantic")
semantic.upsert(ids=ids, documents=chunks)
fixed = client.get_collection("hr_fixed")
print(fixed.count(), "fixed chunks,", semantic.count(), "semantic chunks:", ids)

for label, collection in [("FIXED 300 CHARACTERS", fixed), ("SEMANTIC CHUNKS", semantic)]:
    results = collection.query(query_texts=[sys.argv[1]], n_results=1)
    print(f"\n--- {label}: {results['ids'][0][0]}  distance {results['distances'][0][0]:.2f}")
    print(results["documents"][0][0])
