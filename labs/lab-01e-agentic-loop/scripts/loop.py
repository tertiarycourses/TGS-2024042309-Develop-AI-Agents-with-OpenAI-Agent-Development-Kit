"""Lab 1E: the agentic loop. Keep calling the model until it answers with no tool call.
Usage: uv run loop.py, then type your question."""
import json

from dotenv import load_dotenv
from openai import OpenAI

from web_tools import FUNCTIONS, SEARCH_SCHEMA, WIKIPEDIA_SCHEMA

load_dotenv()
client = OpenAI()
TOOLS = [SEARCH_SCHEMA, WIKIPEDIA_SCHEMA]

question = input("You: ")                       # type your question and press Enter
items = [{"role": "user", "content": question}]
while True:
    response = client.responses.create(model="gpt-6-luna", tools=TOOLS, input=items)
    items += response.output                        # keep the model's turn
    calls = [item for item in response.output if item.type == "function_call"]
    print(f"{len(items)} items so far, {len(calls)} tool call(s)")
    if not calls:                                   # no tool call: this is the final answer
        break
    for call in calls:                              # run every tool, report back under the same call_id
        arguments = json.loads(call.arguments)
        print("tool:", call.name, arguments)
        result = FUNCTIONS[call.name](**arguments)
        items.append({"type": "function_call_output", "call_id": call.call_id, "output": result})

print(response.output_text)
