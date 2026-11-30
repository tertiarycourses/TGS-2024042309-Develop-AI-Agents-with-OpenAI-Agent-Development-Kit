import sys

import chromadb

text = open("hr_policy.txt").read()
chunks = [text[start:start + 300] for start in range(0, len(text), 300)]   # every 300 characters

client = chromadb.PersistentClient(path="chroma_db")
collection = client.get_or_create_collection("hr_fixed")
collection.upsert(ids=[f"chunk-{number}" for number in range(len(chunks))], documents=chunks)
print(collection.count(), "chunks in the vector store")

results = collection.query(query_texts=[sys.argv[1]], n_results=3)
for chunk_id, document, distance in zip(results["ids"][0], results["documents"][0], results["distances"][0]):
    print(f"\n{chunk_id}  distance {distance:.2f}")
    print(document)
