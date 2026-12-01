import json
import sys

import chromadb
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
client = OpenAI()
collection = chromadb.PersistentClient(path="chroma_db").get_collection("hr_semantic")

TOOLS = [{
    "type": "function",
    "name": "search_policy",
    "description": "Search the company HR policy. Use it for any question about leave, claims, remote work or other staff rules.",
    "parameters": {
        "type": "object",
        "properties": {"query": {"type": "string"}},
        "required": ["query"],
    },
}]

items = [{"role": "user", "content": sys.argv[1]}]
while True:
    response = client.responses.create(
        model="gpt-6-luna",
        instructions="Answer staff questions from the HR policy only. Name the chunk id you used. If the policy does not say, say so.",
        tools=TOOLS,
        input=items,
    )
    items += response.output
    calls = [item for item in response.output if item.type == "function_call"]
    if not calls:
        break
    for call in calls:
        query = json.loads(call.arguments)["query"]
        print("tool: search_policy", query)
        results = collection.query(query_texts=[query], n_results=3)
        found = [f"[{chunk_id}] {document}" for chunk_id, document in zip(results["ids"][0], results["documents"][0])]
        items.append({"type": "function_call_output", "call_id": call.call_id, "output": "\n\n".join(found)})
print(response.output_text)
