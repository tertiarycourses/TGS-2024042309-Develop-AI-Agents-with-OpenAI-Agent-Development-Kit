# Lab 1E: Build the agentic loop by hand

> Topic 1 · Create your first agentic loop with the OpenAI SDK · LO1 (K1, A1) · Warm-up lab E of 6 before the main Lab 1G · gpt-6-luna · 7 minutes

**Write the agent loop yourself on the plain API: call, run the tools, send the results back, repeat until the model is done. Once in this course, you see every moving part.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01e.html

## The idea

An **agentic loop** repeats Lab 1D's round until the model answers with no tool call: send the list, run every `function_call`, append each result, send again. **`loop.py`** writes that loop by hand on the plain OpenAI API (`client.responses.create`), so you see every moving part: the `items` list, the exit test and the matching `call_id`. This is the only lab where you write the loop yourself. From Lab 1F on, **`Runner.run`** runs it for you: that is how the OpenAI Agents SDK is meant to be used.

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

## What just happened

- **The loop:** call the model, run every `function_call`, append each `function_call_output` under the same `call_id`, call again. About 20 lines.
- **The exit:** no `function_call` in the output. Never the wording of the reply.
- **The memory:** the list of items, resent in full every turn. It grows by two items per tool call.
- **The brake:** `loop.py` has none. A model that keeps calling tools would loop until your credit runs out.
- **Next:** Lab 1F gives the same model, instructions and tools to an `Agent` and lets `Runner.run_sync` run this loop, with a brake.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | an earlier live run of loop.py; a run of this exact script is pending |
| `Lab-01e-Instructions.pdf` | this page as a PDF |

**Checked on 1 Dec 2026**: the reference solution (in `scripts/`) was run offline against a stand-in API; a live run on gpt-6-luna is pending, so `sample-output.txt` holds an earlier run of loop.py. The prompts were written from that solution; Codex's code will differ in detail.
