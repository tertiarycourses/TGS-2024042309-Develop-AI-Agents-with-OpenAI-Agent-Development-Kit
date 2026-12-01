"""tools.py: every tool the model may ask for, in one file. Plain Python: no AI here.

Each tool has three parts:
  1. the function: ordinary Python that does the work (here web_search; Lab 1D adds wikipedia_summary);
  2. the schema: its name, a description and its parameters (JSON Schema). The model sees only this;
  3. from Lab 1D, with two tools: an entry in FUNCTIONS, so your program finds the function from the name the model asks for.
Add as many tools as you like the same way. They need not be web tools: a calculator, a database lookup, a file reader."""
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
