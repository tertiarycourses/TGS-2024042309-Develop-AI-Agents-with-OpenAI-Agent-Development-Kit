"""tools.py: every tool the model may ask for, in one file. Plain Python: no AI here.

Each tool has three parts:
  1. the function: ordinary Python that does the work (here web_search and wikipedia_summary);
  2. the schema: its name, a description and its parameters (JSON Schema). The model sees only this;
  3. an entry in FUNCTIONS, so your program can find the function from the name the model asks for.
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


def wikipedia_summary(topic: str) -> str:
    """Look up one topic on Wikipedia and return its title and summary as JSON text."""
    url = "https://en.wikipedia.org/api/rest_v1/page/summary/" + topic.replace(" ", "_")
    headers = {"User-Agent": "CourseLab/1.0 (" + os.environ["WIKIPEDIA_CONTACT"] + ")"}   # Wikipedia asks who is calling
    page = httpx.get(url, headers=headers, follow_redirects=True, timeout=30).json()
    return json.dumps({"title": page["title"], "summary": page["extract"]})


# What the model gets to see of each tool: a name, a description and the parameters. Never the code above.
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
WIKIPEDIA_SCHEMA = {
    "type": "function",
    "name": "wikipedia_summary",
    "description": "Get the summary of one Wikipedia page. Use it for background facts about a person, place or thing.",
    "parameters": {
        "type": "object",
        "properties": {"topic": {"type": "string", "description": "The page title, for example Singapore."}},
        "required": ["topic"],
    },
}
FUNCTIONS = {"web_search": web_search, "wikipedia_summary": wikipedia_summary}

if __name__ == "__main__":      # check the tools on their own, no model involved
    print(web_search("OpenAI Agents SDK")[:300])
    print(wikipedia_summary("Singapore")[:300])
