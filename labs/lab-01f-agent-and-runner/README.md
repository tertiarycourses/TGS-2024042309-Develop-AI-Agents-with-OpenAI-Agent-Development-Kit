# Lab 1F: Hand the loop to Agent and Runner

> Topic 1 · Create your first agentic loop with the OpenAI SDK · LO1 (K1, A1) · Warm-up lab F of 6 before the main Lab 1G · gpt-6-luna · 7 minutes

**The same agent as Lab 1E in the OpenAI Agents SDK: an Agent holds the model, instructions and tools, and one Runner line replaces your whole loop.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01f.html

## The idea

The OpenAI Agents SDK is built on two objects. An **`Agent`** holds the model, the instructions and the tools; creating one makes no API call. **`Runner.run`** takes the Agent and the user's message and runs the agentic loop from Lab 1E until the model answers with no tool call. `Runner.run_sync` is the same call for a plain script. **`@function_tool`** turns a Python function into a tool: the type hints become the parameters and the docstring becomes the description. Ask the same question as in Lab 1E: the same `Tool:` lines, the same kind of answer.

**So why use `Agent`?** The loop is the easy part. What `loop.py` leaves to you, the SDK already does:

| In `loop.py` you write | With `Agent` + `Runner` |
|---|---|
| the `while` loop and the exit test (no `function_call`) | `Runner.run_sync(agent, question)` |
| the `items` list, `function_call_output` and the matching `call_id` | kept for you, every turn |
| a JSON schema per tool, by hand, in `tools.py` | `@function_tool` builds it from the type hints and the docstring |
| `FUNCTIONS[call.name](**json.loads(...))` | Runner finds and runs the right function |
| a brake: nothing stops a loop that never ends | `max_turns` (default 10) stops it with an error |
| a guard for `tool_choice="required"` | Runner resets it to `auto` after a tool call, so the loop can end |
| logging, to see what happened | tracing: every run appears under **Traces** in the OpenAI dashboard |

Every lab after this one builds on `Agent` and `Runner`: the customer resolution agent (Lab 1G), RAG (Topic 2), guardrails (Topic 3), MCP servers (Topic 4) and agent teams (Topic 5). **`loop.py` is how it works; `Agent` is what you build with.**

Watch it first: open the [simulation for Lab 1F](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html?lab=1f) and step through it.

## Before you start

- Keep working in the `llm-first-steps` folder from Lab 1A, in the same chat.
- Behind? Copy the previous lab's finished code from its `scripts/` folder.

## Step 1 · Hand the same job to Agent and Runner

Paste this prompt into Codex:

```text
Create agent.py: the same agent as loop.py, built with the OpenAI Agents SDK. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. from agents import Agent, Runner, function_tool. Use the same INSTRUCTIONS as loop.py. Write two functions decorated with @function_tool, web_search(query: str) -> str and wikipedia_summary(topic: str) -> str. Give each a docstring: first the tool's description from tools.py, then an Args: section with the parameter's description from tools.py. Each function prints "Tool:", its name and its argument as a dict, then returns the matching function from tools. Create the agent over several lines, one argument per line: agent = Agent(name="Researcher", model="gpt-6-luna", instructions=INSTRUCTIONS, tools=[web_search, wikipedia_summary]). Ask for the question with question = input("You: "), then result = Runner.run_sync(agent, question, max_turns=10) and print result.final_output. Add a comment on that line: it replaces the whole while loop of loop.py.
```

Run it in your terminal:

```bash
uv run agent.py
```

**Checkpoint.** At `You:` type the Merlion question from Lab 1E. You see the same two `Tool:` lines and a similar answer, but your file has no while loop, no items list, no call_id and no schema: `@function_tool` wrote the schemas and `Runner.run_sync` ran the loop. Put the two files side by side: about 20 lines of loop against one line. Try it: add `model_settings=ModelSettings(tool_choice="required")` to the Agent (import ModelSettings from agents) and run it again. It still finishes, because Runner resets tool_choice to auto after a tool call. In loop.py you would have to write that guard yourself.

## What just happened

- **Same agent, two ways.** `loop.py`: about 20 lines of loop on the plain API. `agent.py`: an `Agent` (model + instructions + tools) and one `Runner.run_sync` line. Same `Tool:` lines, same answer.
- **The tools:** `@function_tool` read each function's type hints and docstring (the `Args:` lines describe the parameters) and wrote the same schemas you typed by hand in `tools.py`.
- **The exit and the memory:** Runner tested for a reply with no tool call and kept the list of items. You read the answer in `result.final_output`; `result.new_items` holds every step.
- **The brake:** `max_turns=10` stops a runaway loop with an error: a safety net, never the plan.
- **Why `Agent`:** less code to get wrong, and guardrails, MCP servers and multi-agent hand-offs (Topics 3 to 5) attach to an `Agent`. You would otherwise add each one to your own loop by hand.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | no reference run yet: the live run is pending |
| `Lab-01f-Instructions.pdf` | this page as a PDF |

**Checked on 1 Dec 2026**: the reference solution (in `scripts/`) was run offline against a stand-in API; a live run on gpt-6-luna is pending, so `sample-output.txt` holds no run yet. The prompts were written from that solution; Codex's code will differ in detail.
