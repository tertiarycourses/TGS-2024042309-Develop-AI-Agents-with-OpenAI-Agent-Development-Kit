"""Pre-tool and post-tool hooks for CasaLuma's agent, built on the OpenAI Agents SDK's tool guardrails.

pre_tool_use runs BEFORE every tool call and can deny it. post_tool_use runs AFTER every tool call, before the
model reads the result, and can replace the result with a cleaned copy. Both write one JSON line per decision to
audit.log. The $500 rule lives here, in code, and nowhere in the prompt.
"""
import json
import time
from datetime import datetime, timezone
from pathlib import Path

from agents import (ToolGuardrailFunctionOutput, ToolInputGuardrailData, ToolOutputGuardrailData,
                    tool_input_guardrail, tool_output_guardrail)

from tools import refunded_so_far

AUDIT = Path(__file__).with_name("audit.log")
REFUND_LIMIT = 500.0
STATUS = {1: "pending", 2: "shipped", 3: "delivered"}
DENIED = "DENIED by pre_tool_use. "
ECHO = True   # agent.py turns this off for quiet test runs


def audit(hook: str, tool: str, tool_input, **fields) -> None:
    line = {"time": datetime.now(timezone.utc).isoformat(timespec="seconds"), "hook": hook, "tool": tool,
            "input": tool_input, **fields}
    with AUDIT.open("a") as f:
        f.write(json.dumps(line) + "\n")


def say(text: str) -> None:
    if ECHO:
        print(text)


@tool_input_guardrail(name="pre_tool_use")
def pre_tool_use(data: ToolInputGuardrailData) -> ToolGuardrailFunctionOutput:
    """Runs before every tool call. Denies any refund that would take an order above $500 without a human."""
    tool = data.context.tool_name
    args = json.loads(data.context.tool_arguments or "{}")
    if tool == "process_refund":
        already = refunded_so_far(args.get("order_id", ""))
        total = already + float(args.get("amount", 0))
        if total > REFUND_LIMIT:
            reason = (f"Policy: refunds above ${REFUND_LIMIT:.0f} need human approval (this one would bring the refunds "
                      f"on {args.get('order_id')} to ${total:.2f}). Do not retry process_refund. Call escalate_to_human "
                      f"with refund_amount={args.get('amount')} instead.")
            audit("pre_tool_use", tool, args, decision="deny", reason=reason)
            say(f"  pre_tool_use DENY {tool}({args}): {reason}")
            return ToolGuardrailFunctionOutput.reject_content(DENIED + reason)
    audit("pre_tool_use", tool, args, decision="allow")
    return ToolGuardrailFunctionOutput.allow()


def normalise(result: dict) -> tuple[dict, list[str]]:
    """Unix seconds -> ISO 8601 UTC text; numeric status codes -> words. Returns (clean_result, changes)."""
    clean, changes = dict(result), []
    if isinstance(clean.get("placed_at"), (int, float)):
        iso = datetime.fromtimestamp(clean["placed_at"], timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        changes.append(f"placed_at {clean['placed_at']} -> {iso}")
        clean["placed_at"] = iso
    if isinstance(clean.get("status"), int) and clean["status"] in STATUS:
        changes.append(f"status {clean['status']} -> {STATUS[clean['status']]}")
        clean["status"] = STATUS[clean["status"]]
    return clean, changes


def as_dict(output):
    """Read a tool result as a dict. A local tool returns JSON text; an MCP tool returns a content block
    {"type": "text", "text": "<JSON>"} (or a list of them), so unwrap that first."""
    if isinstance(output, list) and output:
        output = output[0]
    if isinstance(output, dict) and output.get("type") == "text":
        output = output.get("text", "")
    if isinstance(output, str):
        try:
            output = json.loads(output)
        except json.JSONDecodeError:
            return None
    return output if isinstance(output, dict) else None


@tool_output_guardrail(name="post_tool_use")
def post_tool_use(data: ToolOutputGuardrailData) -> ToolGuardrailFunctionOutput:
    """Runs after every tool call, before the model reads the result. Cleans raw order data."""
    tool = data.context.tool_name
    args = json.loads(data.context.tool_arguments or "{}")
    result = as_dict(data.output)
    if isinstance(result, dict) and not result.get("is_error"):
        clean, changes = normalise(result)
        if changes:
            audit("post_tool_use", tool, args, changes=changes)
            for c in changes:
                say(f"  post_tool_use normalised {c}")
            # The SDK has no "modify" outcome: reject_content sends the model this text INSTEAD of the raw result.
            return ToolGuardrailFunctionOutput.reject_content(json.dumps(clean))
    audit("post_tool_use", tool, args, changes=[])
    return ToolGuardrailFunctionOutput.allow()


def add_hooks(tools: list) -> list:
    """Attach both hooks to every function tool, so no tool call can skip them."""
    for t in tools:
        t.tool_input_guardrails = [pre_tool_use]
        t.tool_output_guardrails = [post_tool_use]
    return tools
