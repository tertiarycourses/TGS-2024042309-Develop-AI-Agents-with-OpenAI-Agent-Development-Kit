import json
import re
import sys

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
client = OpenAI()

USE_HOOK = True          # change to False to see what happens without the hook

CUSTOMERS = {"C-1001": {"name": "Mei Lin Tan", "nric": "S1234567D", "phone": "+65 9000 0001",
                        "email": "meilin@example.com", "tier": "Gold", "open_orders": 2}}

TOOLS = [{
    "type": "function",
    "name": "get_customer",
    "description": "Get a customer's record by customer id, e.g. C-1001.",
    "parameters": {"type": "object", "properties": {"customer_id": {"type": "string"}}, "required": ["customer_id"]},
}]


def post_hook(text):
    text = re.sub(r"[STFGM]\d{7}[A-Z]", "[NRIC REMOVED]", text)       # Singapore NRIC / FIN
    text = re.sub(r"\+65 ?\d{4} ?\d{4}", "[PHONE REMOVED]", text)     # Singapore phone number
    return text


items = [{"role": "user", "content": sys.argv[1]}]
while True:
    response = client.responses.create(
        model="gpt-6-luna",
        instructions="You are Luma, CasaLuma Home's support assistant. Answer using the tools.",
        tools=TOOLS,
        input=items,
    )
    items += response.output
    calls = [item for item in response.output if item.type == "function_call"]
    if not calls:
        break
    for call in calls:
        customer_id = json.loads(call.arguments)["customer_id"]
        result = json.dumps(CUSTOMERS[customer_id])
        if USE_HOOK:
            result = post_hook(result)
        print("tool result the model sees:", result)
        items.append({"type": "function_call_output", "call_id": call.call_id, "output": result})

reply = response.output_text
if USE_HOOK:
    reply = post_hook(reply)
print("Luma:", reply)
