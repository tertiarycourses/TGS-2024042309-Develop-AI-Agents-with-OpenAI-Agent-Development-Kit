"""CasaLuma Home's customer resolution agent, built with the OpenAI Agents SDK.

Runner.run is the agentic loop: call the model, run every tool it asks for, send the results back,
and repeat until the model answers without a tool call (or max_turns is reached).
Since Lab 4 the four support tools come from the MCP server (mcp_server.py); search_policies stays a local tool.
Usage: uv run agent.py "your customer message"
"""
import asyncio
import json
import os
import sys

from dotenv import load_dotenv

from agents import Agent, Runner, RunHooks, ToolCallItem, ToolCallOutputItem
from agents.mcp import MCPServerStdio

import hooks
from tools import search_policies_tool

load_dotenv()
MODEL = os.getenv("OPENAI_MODEL", "gpt-6-luna")
MAX_TURNS = 10
HERE = os.path.dirname(os.path.abspath(__file__))

# The MCP client: starts mcp_server.py as a child process and talks to it over stdio.
# The Lab 3 hooks are attached here, at the MCP boundary, so every MCP tool call still passes through them.
support_server = MCPServerStdio(
    name="casaluma-support",
    params={"command": sys.executable, "args": [os.path.join(HERE, "mcp_server.py")], "cwd": HERE},
    cache_tools_list=True,
    client_session_timeout_seconds=20,
    tool_input_guardrails=[hooks.pre_tool_use],
    tool_output_guardrails=[hooks.post_tool_use],
)
_connected = False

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


agent = Agent(name="CasaLuma support", instructions=INSTRUCTIONS, model=MODEL,
              tools=hooks.add_hooks([search_policies_tool]), mcp_servers=[support_server])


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
                parsed = hooks.as_dict(item.output)          # local JSON text or an MCP content block
                entry["result"] = parsed if parsed is not None else item.output
                entry["is_error"] = isinstance(parsed, dict) and bool(parsed.get("is_error"))
    return calls


async def connect() -> None:
    """Start the MCP server once (the web app calls this at start-up)."""
    global _connected
    if not _connected:
        await support_server.connect()
        _connected = True


async def disconnect() -> None:
    global _connected
    if _connected:
        await support_server.cleanup()
        _connected = False


async def run_agent_async(message: str, session=None, quiet: bool = False) -> dict:
    await connect()
    printer = LoopPrinter(quiet=quiet)
    hooks.ECHO = not quiet
    result = await Runner.run(agent, message, hooks=printer, max_turns=MAX_TURNS, session=session)
    return {"text": str(result.final_output), "calls": _calls(result), "turns": printer.turn}


def run_agent(message: str, session=None, quiet: bool = False) -> dict:
    """Run one customer message through the loop. Returns the reply, every tool call and the turn count."""
    async def once():
        try:
            return await run_agent_async(message, session=session, quiet=quiet)
        finally:
            await disconnect()
    return asyncio.run(once())


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit('Usage: uv run agent.py "your customer message"')
    out = run_agent(sys.argv[1])
    print("\n=== Reply to the customer ===")
    print(out["text"])
