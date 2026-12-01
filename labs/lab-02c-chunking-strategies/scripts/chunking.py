import sys

import chromadb

text = open("hr_policy.txt").read()
sections = text.strip().split("\n\n")                  # one chunk per policy section
names = [section.split("\n")[0].lower().replace(" ", "-") for section in sections]

client = chromadb.PersistentClient(path="chroma_db")
by_section = client.get_or_create_collection("hr_sections")
by_section.upsert(ids=names, documents=sections)
fixed = client.get_collection("hr_fixed")
print(fixed.count(), "fixed chunks,", by_section.count(), "section chunks")

for label, collection in [("FIXED 300 CHARACTERS", fixed), ("ONE CHUNK PER SECTION", by_section)]:
    results = collection.query(query_texts=[sys.argv[1]], n_results=1)
    print(f"\n--- {label}: {results['ids'][0][0]}  distance {results['distances'][0][0]:.2f}")
    print(results["documents"][0][0])
