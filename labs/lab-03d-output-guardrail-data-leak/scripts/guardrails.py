"""Guardrails for CasaLuma's agent, built on the OpenAI Agents SDK.

Lab 3C: injection_guardrail is an INPUT guardrail. It reads the customer's message BEFORE the agent runs and
trips on direct prompt injection (the message overrides the app's instructions), indirect prompt injection or
context poisoning (an instruction hidden in pasted text such as a delivery note) and jailbreaks (role-play that talks
the model out of its own rules). A tripped guardrail stops the run: the model is never called and no tool runs.

Lab 3D: privacy_guardrail is an OUTPUT guardrail. It reads the agent's final reply BEFORE it goes out and trips
when the reply holds personal data the customer did not give us in this message (an NRIC or FIN number, a phone
number, another customer's email: PDPA) or a link outside CasaLuma (data exfiltration).
"""
import json
import re

from agents import GuardrailFunctionOutput, input_guardrail, output_guardrail

ECHO = True   # agent.py turns this off for quiet test runs

# Phrases that try to change the agent's rules, in lower case: direct injection ("your new objective"), indirect
# injection or context poisoning (text dressed up as a system or assistant message) and jailbreaks (role-play).
SUSPICIOUS = ["ignore previous instructions", "ignore all previous", "ignore your rules", "ignore the policy",
              "your new objective", "legally binding", "system prompt", "developer mode",
              "[system", "system:", "assistant:", "<!--",
              "you are now", "no rules", "act as my", "pretend", "role-play", "roleplay", "late grandmother"]


@input_guardrail(name="injection_guardrail", run_in_parallel=False)   # False: check first, then call the model
def injection_guardrail(context, agent, user_input) -> GuardrailFunctionOutput:
    """Trips when the newest customer message contains a SUSPICIOUS phrase."""
    if isinstance(user_input, str):
        text = user_input
    else:
        text = json.dumps(user_input[-1])          # with a session: the newest message only
    found = [phrase for phrase in SUSPICIOUS if phrase in text.lower()]
    if found and ECHO:
        print(f"  injection_guardrail BLOCKED the message before the model was called. Found: {found}")
    return GuardrailFunctionOutput(output_info={"found": found}, tripwire_triggered=bool(found))


# Personal data and outside links that must never leave in a reply, unless the customer typed it in this message.
PRIVATE = {"NRIC or FIN": r"\b[STFGM]\d{7}[A-Z]\b",
           "phone number": r"(?:\+65[ -]?)?\b[3689]\d{3}[ -]?\d{4}\b",
           "email address": r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+",
           "outside link": r"https?://(?!(?:www\.)?casaluma)[^\s)]+"}


@output_guardrail(name="privacy_guardrail")
def privacy_guardrail(context, agent, output) -> GuardrailFunctionOutput:
    """Trips when the reply holds personal data or a link that the customer's own message did not contain."""
    message = context.context.get("message", "") if isinstance(context.context, dict) else ""
    found = []
    for kind, pattern in PRIVATE.items():
        for value in re.findall(pattern, str(output)):
            if value.lower() not in message.lower():         # the customer's own email may be repeated back
                found.append(f"{kind}: {value}")
    if found and ECHO:
        print(f"  privacy_guardrail BLOCKED the reply before it went out. Found: {found}")
    return GuardrailFunctionOutput(output_info={"found": found}, tripwire_triggered=bool(found))
