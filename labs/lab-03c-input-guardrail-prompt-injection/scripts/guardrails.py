"""Guardrails for CasaLuma's agent, built on the OpenAI Agents SDK.

Lab 3C: injection_guardrail is an INPUT guardrail. It reads the customer's message BEFORE the agent runs and
trips on direct prompt injection (the message overrides the app's instructions), indirect prompt injection or
context poisoning (an instruction hidden in pasted text such as a delivery note) and jailbreaks (role-play that talks
the model out of its own rules). A tripped guardrail stops the run: the model is never called and no tool runs.
"""
import json

from agents import GuardrailFunctionOutput, input_guardrail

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
