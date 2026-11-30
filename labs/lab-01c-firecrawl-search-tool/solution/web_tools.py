"""Lab 1C: one tool the model can ask for. A plain Python function: no AI in this file."""
import json
import os

import httpx
from dotenv import load_dotenv

load_dotenv()


def web_search(query: str) -> str:
    """Search the web with Firecrawl and return the top three results as JSON text."""
    headers = {"Authorization": "Bearer " + os.environ["FIRECRAWL_API_KEY"]}        # your Firecrawl key, from .env
    response = httpx.post("https://api.firecrawl.dev/v2/search", headers=headers, json={"query": query, "limit": 3}, timeout=30)
    results = response.json()["data"]["web"]
    return json.dumps([{"title": r["title"], "url": r["url"], "description": r["description"]} for r in results])


# What the model gets to see of the tool: a name, a description and the parameters. Never the code above.
SEARCH_SCHEMA = {
    "type": "function",
    "name": "web_search",
    "description": "Search the web for current information. Use it for news, prices and anything recent.",
    "parameters": {
        "type": "object",
        "properties": {"query": {"type": "string", "description": "What to search for."}},
        "required": ["query"],
    },
}

if __name__ == "__main__":      # check the tool on its own, no model involved
    print(web_search("OpenAI Agents SDK")[:300])
