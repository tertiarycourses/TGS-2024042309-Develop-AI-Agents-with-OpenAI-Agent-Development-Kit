import sys

import chromadb
from agents import Agent, Runner, function_tool
from dotenv import load_dotenv

load_dotenv()
collection = chromadb.PersistentClient(path="chroma_db").get_collection("hr_semantic")


@function_tool
def search_policy(query: str) -> str:
    """Search the company HR policy. Use it for any question about leave, claims, remote work or other staff rules.
    Args:
        query: What to look for in the policy.
    """
    print("tool: search_policy", query)
    results = collection.query(query_texts=[query], n_results=3)
    found = [f"[{chunk_id}] {document}" for chunk_id, document in zip(results["ids"][0], results["documents"][0])]
    return "\n\n".join(found)


agent = Agent(
    name="HR assistant",
    model="gpt-6-luna",
    instructions="Answer staff questions from the HR policy only. Name the chunk id you used. If the policy does not say, say so.",
    tools=[search_policy],
)

result = Runner.run_sync(agent, sys.argv[1], max_turns=10)    # Runner runs the loop: search, read, answer
print(result.final_output)
