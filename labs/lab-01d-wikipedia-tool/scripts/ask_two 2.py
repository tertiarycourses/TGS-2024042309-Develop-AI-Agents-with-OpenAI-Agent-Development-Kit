"""Lab 1D: two tools. The model reads both descriptions and picks the one that fits the question.
Usage: uv run ask_two.py, then type your question."""
import json

from dotenv import load_dotenv
from openai import OpenAI

from web_tools import FUNCTIONS, SEARCH_SCHEMA, WIKIPEDIA_SCHEMA

load_dotenv()
client = OpenAI()
TOOLS = [SEARCH_SCHEMA, WIKIPEDIA_SCHEMA]
question = input("You: ")                 # type your question and press Enter

items = [{"role": "user", "content": question}]
first = client.responses.create(model="gpt-6-luna", tools=TOOLS, input=items)
items += first.output

for item in first.output:
    if item.type == "function_call":                # the model chose a tool by its description
        arguments = json.loads(item.arguments)
        print("tool:", item.name, arguments)
        result = FUNCTIONS[item.name](**arguments)  # run whichever one it picked
        items.append({"type": "function_call_output", "call_id": item.call_id, "output": result})

second = client.responses.create(model="gpt-6-luna", tools=TOOLS, input=items)
print(second.output_text)
