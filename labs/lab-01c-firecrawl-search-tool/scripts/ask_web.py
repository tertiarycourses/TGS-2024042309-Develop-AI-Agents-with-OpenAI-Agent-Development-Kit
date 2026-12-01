"""Lab 1C: one tool, one round. The model asks for web_search, we run it, we send the result back, it answers.
Usage: uv run ask_web.py, then type your question."""
import json

from dotenv import load_dotenv
from openai import OpenAI

from web_tools import SEARCH_SCHEMA, web_search

load_dotenv()
client = OpenAI()
question = input("You: ")                 # type your question and press Enter

items = [{"role": "user", "content": question}]
first = client.responses.create(model="gpt-6-luna", tools=[SEARCH_SCHEMA], input=items)    # call 1: the question
items += first.output                               # keep whatever the model returned

for item in first.output:
    if item.type == "function_call":                # the model asked for the tool
        query = json.loads(item.arguments)["query"]
        print("tool: web_search", query)
        result = web_search(query)                  # our code runs it
        items.append({"type": "function_call_output", "call_id": item.call_id, "output": result})

second = client.responses.create(model="gpt-6-luna", tools=[SEARCH_SCHEMA], input=items)   # call 2: question + result
print(second.output_text)
