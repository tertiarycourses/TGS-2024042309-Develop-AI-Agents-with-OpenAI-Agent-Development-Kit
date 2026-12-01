"""Lab 1E, part 1: the agentic loop, written by hand on the plain OpenAI API (no Agents SDK).
Keep calling the model until it answers with no tool call. Usage: uv run loop.py, then type your question."""
import json

from dotenv import load_dotenv
from openai import OpenAI

from tools import FUNCTIONS, SEARCH_SCHEMA, WIKIPEDIA_SCHEMA

load_dotenv()
client = OpenAI()
INSTRUCTIONS = "Answer the question and name the sources you used. Check facts with your tools: pick the tool whose description fits."

question = input("You: ")                       # type your question and press Enter
items = [{"role": "user", "content": question}]
while True:                                     # the loop: you write it, and you decide when it stops
    response = client.responses.create(model="gpt-6-luna", instructions=INSTRUCTIONS,
                                       tools=[SEARCH_SCHEMA, WIKIPEDIA_SCHEMA], input=items)
    items += response.output                        # keep the model's turn
    calls = [item for item in response.output if item.type == "function_call"]
    print(f"{len(items)} items so far, {len(calls)} tool call(s)")
    if not calls:                                   # no tool call: this is the final answer
        break
    for call in calls:                              # run every tool, report back under the same call_id
        arguments = json.loads(call.arguments)
        print("Tool:", call.name, arguments)
        result = FUNCTIONS[call.name](**arguments)
        items.append({"type": "function_call_output", "call_id": call.call_id, "output": result})

print(response.output_text)
