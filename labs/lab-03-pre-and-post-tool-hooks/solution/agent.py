"""CasaLuma Home's customer resolution agent, built with the OpenAI Agents SDK.

Runner.run is the agentic loop: call the model, run every tool it asks for, send the results back,
and repeat until the model answers without a tool call (or max_turns is reached).
Usage: uv run agent.py "your customer message"
"""
import asyncio
import json
import os
import sys

from dotenv import load_dotenv

from agents import Agent, Runner, RunHooks, ToolCallItem, ToolCallOutputItem

import hooks
from tools import TOOLS

load_dotenv()
MODEL = os.getenv("OPENAI_MODEL", "gpt-6-luna")
MAX_TURNS = 10

INSTRUCTIONS = """You are the customer resolution agent for CasaLuma Home, an online home and living store in Singapore.
1. Verify the customer with get_customer (by email) before any order tool.
2. Use lookup_order for anything about an order; pass the verified customer_id.
3. Damaged item with photo evidence (damage_photo true): refund the order amount with process_refund.
4. Escalate with escalate_to_human when the customer asks for a person, when policy does not cover the request,
   or when a tool tells you to. The human cannot see this chat: give customer_id, root_cause, recommended_action,
   refund_amount (0 if none) and order_ids.
5. Never say a refund happened unless process_refund returned status issued.
6. For any question about CasaLuma's policies, call search_policies and answer only from its results.
   Cite each fact as [source#section]. If the results do not answer the question, say so and offer a person.
   Never invent a policy, a fee or a time limit.
Reply to the customer in under 120 words. Amounts are in SGD."""


class LoopPrinter(RunHooks):
    """Prints the agentic loop as it runs: one line per model turn and per tool call."""

    def __init__(self, quiet: bool = False):
        self.turn = 0
        self.quiet = quiet

    def say(self, text: str) -> None:
        if not self.quiet:
            print(text)

    async def on_llm_start(self, context, agent, system_prompt, input_items):
        self.turn += 1

    async def on_llm_end(self, context, agent, response):
        calls = [o for o in response.output if getattr(o, "type", "") == "function_call"]
        if calls:
            names = ", ".join(c.name for c in calls)
            self.say(f"\nTurn {self.turn}: the model asked for {len(calls)} tool call(s): {names}")
        else:
            self.say(f"\nTurn {self.turn}: the model answered with no tool call, so the loop stops")

    async def on_tool_end(self, context, agent, tool, result):
        args = getattr(context, "tool_arguments", "")
        self.say(f"  {tool.name}({args}) -> {str(result)[:220]}")


agent = Agent(name="CasaLuma support", instructions=INSTRUCTIONS, model=MODEL, tools=hooks.add_hooks(TOOLS))


def _calls(result) -> list[dict]:
    """Pair every tool call with its output, from the run's new items."""
    calls, by_id = [], {}
    for item in result.new_items:
        if isinstance(item, ToolCallItem):
            raw = item.raw_item
            entry = {"tool": raw.name, "input": json.loads(raw.arguments or "{}"), "result": None, "is_error": False}
            by_id[raw.call_id] = entry
            calls.append(entry)
        elif isinstance(item, ToolCallOutputItem):
            entry = by_id.get(item.raw_item.get("call_id") if isinstance(item.raw_item, dict) else None)
            if entry is not None and isinstance(item.output, str) and item.output.startswith(hooks.DENIED):
                entry.update(result=item.output, is_error=True, denied=True)
            elif entry is not None:
                try:
                    entry["result"] = json.loads(item.output) if isinstance(item.output, str) else item.output
                except json.JSONDecodeError:
                    entry["result"] = item.output
                entry["is_error"] = isinstance(entry["result"], dict) and bool(entry["result"].get("is_error"))
    return calls


async def run_agent_async(message: str, session=None, quiet: bool = False) -> dict:
    printer = LoopPrinter(quiet=quiet)
    hooks.ECHO = not quiet
    result = await Runner.run(agent, message, hooks=printer, max_turns=MAX_TURNS, session=session)
    return {"text": str(result.final_output), "calls": _calls(result), "turns": printer.turn}


def run_agent(message: str, session=None, quiet: bool = False) -> dict:
    """Run one customer message through the loop. Returns the reply, every tool call and the turn count."""
    return asyncio.run(run_agent_async(message, session=session, quiet=quiet))


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit('Usage: uv run agent.py "your customer message"')
    out = run_agent(sys.argv[1])
    print("\n=== Reply to the customer ===")
    print(out["text"])
