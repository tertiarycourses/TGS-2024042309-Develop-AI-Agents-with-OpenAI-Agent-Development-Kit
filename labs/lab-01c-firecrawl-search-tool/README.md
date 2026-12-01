# Lab 1C: Give the model one tool: web search with Firecrawl

> Topic 1 · OpenAI LLM and Agentic Loop · LO1 (K1, A1) · Warm-up lab C of 5 before the main Lab 1F · gpt-6-luna · 7 minutes

**The model's knowledge stops at its cut-off date. One tool lets it look things up, and shows you how tool calling works.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01c.html

## The idea

A **tool** is a Python function plus a description the model can read. The model cannot run it. It writes a request (a `function_call`), your program runs the function and sends the result back, and the model writes the answer. This lab does exactly one round of that.

Watch it first: open the [simulation for Lab 1C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html?lab=1c) and step through it.

## Before you start

- Keep working in the `llm-first-steps` folder from Lab 1A, in the same chat.
- Behind? Copy the previous lab's finished code from its `scripts/` folder.

## Step 1 · Get a free Firecrawl API key

The web search tool in this lab runs on **Firecrawl**. Its free plan gives you **1,000 credits every month**, refreshed monthly, with no credit card. A search costs 2 credits for up to 10 results, so that is about 500 searches a month (firecrawl.dev/pricing, checked 1 Dec 2026).

1. Go to [firecrawl.dev](https://www.firecrawl.dev/) and sign up for a free account.
2. In your Firecrawl dashboard, copy your API key. It starts with `fc-`.
3. Open `.env` in your editor, paste the key after `FIRECRAWL_API_KEY=` and save. Never paste the key into the AI chat.

Check that Python can see it (this prints only found or missing, never the key):

Run it in your terminal:

```bash
uv run python -c "import os; from dotenv import load_dotenv; load_dotenv(); print('FIRECRAWL_API_KEY found' if os.getenv('FIRECRAWL_API_KEY', '').startswith('fc-') else 'FIRECRAWL_API_KEY missing: check .env')"
```

**Checkpoint.** `FIRECRAWL_API_KEY found`. Missing? Save `.env`, check there is no space or quote around the key, and run it again.

## Step 2 · Write the tool

Paste this prompt into Codex:

```text
Create web_tools.py with one plain Python function, web_search(query: str) -> str. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. Load .env with python-dotenv at the top of the file. It sends httpx.post("https://api.firecrawl.dev/v2/search", headers={"Authorization": "Bearer " + os.environ["FIRECRAWL_API_KEY"]}, json={"query": query, "limit": 3}, timeout=30), reads response.json()["data"]["web"], and returns json.dumps of a list with the title, url and description of each result. Below it define SEARCH_SCHEMA, the Responses API function tool schema: type function, name web_search, the description "Search the web for current information. Use it for news, prices and anything recent.", and one required string parameter query. When the file is run directly, print the first 300 characters of web_search("OpenAI Agents SDK").
```

Run it in your terminal:

```bash
uv run web_tools.py
```

**Checkpoint.** A JSON list of three results with titles and URLs. No model was involved: a tool is ordinary code. A KeyError for FIRECRAWL_API_KEY means `.env` has no Firecrawl key yet: paste yours in.

## Step 3 · Let the model ask for it

Paste this prompt into Codex:

```text
Create ask_web.py. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. Ask for the question with question = input("You: ") and start items as a list with it as a user message. Call 1: first = client.responses.create(model="gpt-6-luna", tools=[SEARCH_SCHEMA], input=items). Add first.output to items. For each item in first.output whose type is "function_call": read the query with json.loads(item.arguments)["query"], print it, call web_search(query), and append {"type": "function_call_output", "call_id": item.call_id, "output": result} to items. Call 2: call the model again with the longer list and print its output_text.
```

Run it in your terminal:

```bash
uv run ask_web.py
```

**Checkpoint.** At `You:` type `Search the web and tell me in one sentence what Firecrawl is.` and press Enter. A `tool: web_search ...` line, then a one-sentence answer built from the results. Two model calls, one tool run.

## What just happened

- The model saw only the **schema**: a name, a description and the parameters. Never your code.
- Call 1 returned a `function_call` item, not an answer. Your program ran the function.
- Call 2 carried the question, the model's request and your `function_call_output` with the same `call_id`.
- Your Firecrawl key lives in `.env` beside the OpenAI key. Get one at firecrawl.dev: sign up, open **API Keys** in the dashboard and copy the key that starts with `fc-`.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | a live run on gpt-6-luna |
| `Lab-01c-Instructions.pdf` | this page as a PDF |

**Tested on 1 Dec 2026**: the reference solution (in `scripts/`) was run live on gpt-6-luna and the output saved in `sample-output.txt`. The prompts were written from that solution; Codex's code will differ in detail. The Lab 1C search was recorded earlier on 1 Dec 2026, when the script took the question on the command line; re-run it once FIRECRAWL_API_KEY is set.
