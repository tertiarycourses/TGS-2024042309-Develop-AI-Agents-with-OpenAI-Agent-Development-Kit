import json
import sys

import chromadb
from agents import Agent, Runner
from dotenv import load_dotenv

load_dotenv()
collection = chromadb.PersistentClient(path="chroma_db").get_collection("hr_semantic")

question = sys.argv[1]
results = collection.query(query_texts=[question], n_results=5)       # step 1: fast and rough
ids, documents = results["ids"][0], results["documents"][0]
print("vector search order:", ids)

numbered = "\n\n".join(f"{number}: {document}" for number, document in enumerate(documents))
ranker = Agent(                                                         # step 2: slow and careful
    name="Re-ranker",
    model="gpt-6-luna",
    instructions="Rank the passages by how well they answer the question, best first. Reply with a JSON list of the passage numbers only.",
)
result = Runner.run_sync(ranker, f"Question: {question}\n\n{numbered}")
order = json.loads(result.final_output)
print("re-ranked order:    ", [ids[number] for number in order])
print("\nbest passage:\n" + documents[order[0]])
