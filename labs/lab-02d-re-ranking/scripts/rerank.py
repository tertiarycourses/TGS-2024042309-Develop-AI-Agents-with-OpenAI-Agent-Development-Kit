import json
import sys

import chromadb
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
client = OpenAI()
collection = chromadb.PersistentClient(path="chroma_db").get_collection("hr_semantic")

question = sys.argv[1]
results = collection.query(query_texts=[question], n_results=5)       # step 1: fast and rough
ids, documents = results["ids"][0], results["documents"][0]
print("vector search order:", ids)

numbered = "\n\n".join(f"{number}: {document}" for number, document in enumerate(documents))
response = client.responses.create(                                     # step 2: slow and careful
    model="gpt-6-luna",
    instructions="Rank the passages by how well they answer the question, best first. Reply with a JSON list of the passage numbers only.",
    input=f"Question: {question}\n\n{numbered}",
)
order = json.loads(response.output_text)
print("re-ranked order:    ", [ids[number] for number in order])
print("\nbest passage:\n" + documents[order[0]])
