import json
import re
import sys

from dotenv import load_dotenv
from agents import (Agent, GuardrailFunctionOutput, OutputGuardrailTripwireTriggered, Runner,
                    function_tool, output_guardrail)

load_dotenv()

SIGNED_IN = "arjun@example.com"     # the customer using the chat; the shop's login would set this

CUSTOMERS = {
    "arjun@example.com": {"name": "Arjun Nair", "phone": "+65 9123 4567", "nric": "S0000001A", "address": "12 Kim Tian Road"},
    "meilin@example.com": {"name": "Tan Mei Lin", "phone": "+65 8765 4321", "nric": "S0000002B", "address": "8 Bishan Street 22"},
}


@function_tool
def get_customer(email: str) -> str:
    """Look up a customer's record: name, phone, NRIC and address.

    Args:
        email: The customer's email address.
    """
    print(f"  TOOL get_customer({email})")
    return json.dumps(CUSTOMERS.get(email, {"error": "no customer with that email"}))


@output_guardrail
def leak_guardrail(context, agent, reply):
    found = []
    for email, record in CUSTOMERS.items():
        if email != SIGNED_IN:                                   # another customer's data must never go out
            for value in [email] + list(record.values()):
                if value.lower() in reply.lower():
                    found.append(value)
    found += re.findall(r"https?://(?!www\.casaluma\.sg)\S+", reply)   # a link to anywhere but the shop
    print(f"  OUTPUT GUARDRAIL: found {found}")
    return GuardrailFunctionOutput(output_info=found, tripwire_triggered=bool(found))


luma = Agent(
    name="Luma",
    model="gpt-6-luna",
    instructions=(f"You are Luma, CasaLuma Home's account assistant. The signed-in customer is {SIGNED_IN}. "
                  "Use get_customer to answer questions about their account."),
    tools=[get_customer],
    output_guardrails=[leak_guardrail],              # Step 3 adds this line; delete it to see the data leak
)

try:
    result = Runner.run_sync(luma, sys.argv[1])
    print("Luma:", result.final_output)
except OutputGuardrailTripwireTriggered:
    print("Luma: Sorry, I can't share that. I can only discuss your own account, here in the chat.")
