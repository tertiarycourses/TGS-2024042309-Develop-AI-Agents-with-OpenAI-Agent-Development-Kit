# Lab 1E: The agentic loop, then Runner.run

> Topic 1 · OpenAI LLM and Agentic Loop · LO1 (K1, A1) · Warm-up lab E of 5 before the main Lab 1F · gpt-6-luna · 7 minutes

**Put the two calls inside a loop and the chatbot becomes an agent: it keeps going until the job is done.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01e.html

## The idea

An **agentic loop** repeats the round from Lab 1C until the model answers with no tool call: send the list, run every `function_call`, append each result, send again. `Runner.run` in the OpenAI Agents SDK is this same loop, written for you.

Watch it first: open the [simulation for Lab 1E](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html?lab=1e) and step through it.

## Before you start

- Keep working in the `llm-first-steps` folder from Lab 1A, in the same chat.
- Behind? Copy the previous lab's finished code from its `scripts/` folder.

## Step 1 · Write the loop by hand

Paste this prompt into Codex:

```text
Create loop.py. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. Ask for the question with question = input("You: ") and start items with it as a user message. In a while True loop: response = client.responses.create(model="gpt-6-luna", tools=[SEARCH_SCHEMA, WIKIPEDIA_SCHEMA], input=items); add response.output to items; collect the function_call items into calls; print how many items there are so far and how many tool calls; break if there are no calls; otherwise for each call read the arguments with json.loads, print the tool name and arguments, run FUNCTIONS[call.name](**arguments) and append the function_call_output with the same call_id. After the loop print response.output_text.
```

Run it in your terminal:

```bash
uv run loop.py
```

**Checkpoint.** At `You:` type `Look up the Merlion on Wikipedia, then search the web for where the original statue stands today. Two sentences.` and press Enter. `2 items so far, 1 tool call(s)`, then 4, then `6 items so far, 0 tool call(s)` and the answer. Two tools, one after the other, and no code of yours chose the order.

## Step 2 · Let the Agents SDK run the loop

Paste this prompt into Codex:

```text
Create agent_sdk.py with the OpenAI Agents SDK. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. from agents import Agent, Runner, function_tool. Write two functions decorated with @function_tool, web_search(query: str) -> str and wikipedia_summary(topic: str) -> str, each with a one-line docstring that repeats the tool's description and a body that returns the matching web_tools function. Create agent = Agent(name="Researcher", model="gpt-6-luna", instructions="Answer the question. Use your tools when you need facts. Name the source you used.", tools=[web_search, wikipedia_summary]). Ask for the question with question = input("You: "), then result = Runner.run_sync(agent, question) and print result.final_output.
```

Run it in your terminal:

```bash
uv run agent_sdk.py
```

**Checkpoint.** At `You:` type `Use Wikipedia to tell me in one sentence what a merlion is.` and press Enter. A one-sentence answer that names Wikipedia. No while loop in your file: `Runner.run_sync` ran it.

## What just happened

- **The exit:** no `function_call` in the output. Never the wording of the reply.
- **The memory:** the list of items, resent in full every turn.
- **The brake:** this bare loop has none. `Runner.run` adds `max_turns` (default 10): a safety net, never the plan.
- `Runner.run_sync(agent, question)` = call the model, run the tools, append, repeat, then hand back `final_output`. `Runner.run` is the same thing for async code.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | a live run on gpt-6-luna |
| `Lab-01e-Instructions.pdf` | this page as a PDF |

**Tested on 1 Dec 2026**: the reference solution (in `scripts/`) was run live on gpt-6-luna and the output saved in `sample-output.txt`. The prompts were written from that solution; Codex's code will differ in detail.
