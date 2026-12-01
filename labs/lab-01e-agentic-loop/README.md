# Lab 1E: Build the agentic loop, then use Agent and Runner

> Topic 1 · Create your first agentic loop with the OpenAI SDK · LO1 (K1, A1) · Warm-up lab E of 5 before the main Lab 1F · gpt-6-luna · 7 minutes

**Write the agent loop yourself on the plain API, then hand the same job to the Agents SDK. Same tools, same answer: see what the SDK does for you.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01e.html

## The idea

An **agentic loop** repeats Lab 1D's round until the model answers with no tool call: send the list, run every `function_call`, append each result, send again. You build the same agent twice, on purpose. **`loop.py`** writes the loop by hand on the plain OpenAI API (`client.responses.create`), so you see every moving part. **`agent_sdk.py`** gives the same model, instructions and tools to an **`Agent`**, and **`Runner.run_sync`** runs the loop for you. Ask both the same question: the same `Tool:` lines, the same kind of answer.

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

And the rest of this course plugs into `Agent`: guardrails (Topic 3), MCP servers (Topic 4), agents that hand work to other agents (Topic 5). **`loop.py` is how it works; `Agent` is what you build with.**

Watch it first: open the [simulation for Lab 1E](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html?lab=1e) and step through it.

## Before you start

- Keep working in the `llm-first-steps` folder from Lab 1A, in the same chat.
- Behind? Copy the previous lab's finished code from its `scripts/` folder.

## Step 1 · Write the loop by hand

Paste this prompt into Codex:

```text
Create loop.py: the agentic loop by hand, on the plain OpenAI API, with no Agents SDK. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. Set INSTRUCTIONS = "Answer the question and name the sources you used. Check facts with your tools: pick the tool whose description fits." Ask for the question with question = input("You: ") and start items with it as a user message. In a while True loop: response = client.responses.create(model="gpt-6-luna", instructions=INSTRUCTIONS, tools=[SEARCH_SCHEMA, WIKIPEDIA_SCHEMA], input=items); add response.output to items; collect the function_call items into calls; print how many items there are so far and how many tool calls; break if there are no calls; otherwise for each call read the arguments with json.loads, print "Tool:", the tool name and the arguments, run FUNCTIONS[call.name](**arguments) and append the function_call_output with the same call_id. After the loop print response.output_text.
```

Run it in your terminal:

```bash
uv run loop.py
```

**Checkpoint.** At `You:` type `Look up the Merlion on Wikipedia, then search the web for where the original statue stands today. Two sentences.` and press Enter. `2 items so far, 1 tool call(s)` and a `Tool: wikipedia_summary` line, then 4 items and a `Tool: web_search` line, then `6 items so far, 0 tool call(s)` and the answer. Two tools, one after the other, and no code of yours chose the order.

## Step 2 · Hand the same job to Agent and Runner

Paste this prompt into Codex:

```text
Create agent_sdk.py: the same agent as loop.py, built with the OpenAI Agents SDK. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. from agents import Agent, Runner, function_tool. Use the same INSTRUCTIONS as loop.py. Write two functions decorated with @function_tool, web_search(query: str) -> str and wikipedia_summary(topic: str) -> str, each with a one-line docstring that repeats the tool's description from tools.py; each prints "Tool:", its name and its argument as a dict, then returns the matching function from tools. Create agent = Agent(name="Researcher", model="gpt-6-luna", instructions=INSTRUCTIONS, tools=[web_search, wikipedia_summary]). Ask for the question with question = input("You: "), then result = Runner.run_sync(agent, question, max_turns=10) and print result.final_output. Add a comment on that line: it replaces the whole while loop of loop.py.
```

Run it in your terminal:

```bash
uv run agent_sdk.py
```

**Checkpoint.** At `You:` type the same Merlion question. You see the same two `Tool:` lines and a similar answer, but your file has no while loop, no items list, no call_id and no schema: `@function_tool` wrote the schemas and `Runner.run_sync` ran the loop. Put the two files side by side: about 20 lines of loop against one line. Try it: add `model_settings=ModelSettings(tool_choice="required")` to the Agent (import ModelSettings from agents) and run it again. It still finishes, because Runner resets tool_choice to auto after a tool call. In loop.py you would have to write that guard yourself.

## What just happened

- **Same agent, two ways.** `loop.py`: about 20 lines of loop on the plain API. `agent_sdk.py`: an `Agent` (model + instructions + tools) and one `Runner.run_sync` line. Same `Tool:` lines, same answer.
- **The exit:** no `function_call` in the output. Never the wording of the reply. In `loop.py` you wrote that test; in `agent_sdk.py`, Runner did.
- **The memory:** the list of items, resent in full every turn. `loop.py` keeps it in `items`; Runner keeps it for you.
- **The brake:** `loop.py` has none. `max_turns=10` in `agent_sdk.py` stops a runaway loop with an error: a safety net, never the plan.
- **Why `Agent`:** less code to get wrong, and guardrails, MCP servers and multi-agent hand-offs (Topics 3 to 5) attach to an `Agent`. You would otherwise add each one to your own loop by hand.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | an earlier live run of loop.py; a run of these exact scripts is pending |
| `Lab-01e-Instructions.pdf` | this page as a PDF |

**Checked on 1 Dec 2026**: the reference solution (in `scripts/`) was run offline against a stand-in API; a live run on gpt-6-luna is pending, so `sample-output.txt` holds an earlier run of loop.py. The prompts were written from that solution; Codex's code will differ in detail.
