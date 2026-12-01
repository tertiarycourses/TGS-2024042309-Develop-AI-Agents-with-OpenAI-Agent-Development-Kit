# Lab 1D: A chatbot with two tools: web search and Wikipedia

> Topic 1 · Create your first agentic loop with the OpenAI SDK · LO1 (K1, A1) · Warm-up lab D of 6 before the main Lab 1G · gpt-6-luna · 7 minutes

**Lab 1C's research chatbot gets a second tool, Wikipedia. Two tools, no if-statement: the model reads both descriptions and picks the one that fits each question.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01d.html

## The idea

This is still Lab 1C's chatbot: the same history list, a system prompt and `tool_choice="auto"`, now with **two** tools in `tools.py`. The system prompt says to check every fact with a tool; the **descriptions** decide **which** one. Ask who the first president of Singapore was and it reads Wikipedia ("background facts about a person"); ask why Jensen Huang resigned from Nvidia in November 2026 and it searches the web ("news and anything recent"). The description is the router: a vague one sends questions to the wrong tool.

Watch it first: open the [simulation for Lab 1D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html?lab=1d) and step through it.

## Before you start

- Keep working in the `llm-first-steps` folder from Lab 1A, in the same chat.
- Behind? Copy the previous lab's finished code from its `scripts/` folder.

## Step 1 · Add the Wikipedia tool

Paste this prompt into Codex:

```text
In tools.py add a second plain function, wikipedia_summary(topic: str) -> str. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. It sends httpx.get to https://en.wikipedia.org/api/rest_v1/page/summary/ followed by the topic with spaces replaced by underscores, with follow_redirects=True, timeout=30 and the header User-Agent set to "CourseLab/1.0 (" + os.environ["WIKIPEDIA_CONTACT"] + ")". It returns json.dumps of the page's title and its extract as summary. Add WIKIPEDIA_SCHEMA (name wikipedia_summary; description "Get the summary of one Wikipedia page. Use it for background facts about a person, place or thing."; one required string parameter topic) and a dict FUNCTIONS that maps each tool name to its function. When the file is run directly, also print the first 300 characters of wikipedia_summary("Singapore").
```

Run it in your terminal:

```bash
uv run tools.py
```

**Checkpoint.** Two lines: the search results and the Singapore summary. A KeyError for WIKIPEDIA_CONTACT means `.env` has no contact yet: put your own email there. Wikipedia refuses scripts that do not say who is calling.

## Step 2 · Offer both tools

Paste this prompt into Codex:

```text
Copy ask_llm.py to ask_two.py and give it both tools: tools=[SEARCH_SCHEMA, WIKIPEDIA_SCHEMA], still with tool_choice="auto" and the same if-calls / else-first.output_text ending. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. Change the system prompt so it names no tool: it tells the model to check every factual answer (a person, a place, a date, news, a price, a release) with one of its tools before replying, to pick the tool whose description fits the question and to name the source it used; it may answer without a tool only when no fact needs checking, such as a sum or a greeting. For each function_call item, read arguments = json.loads(item.arguments), print "Tool:", item.name and the arguments, and run result = FUNCTIONS[item.name](**arguments).
```

Run it in your terminal:

```bash
uv run ask_two.py
```

**Checkpoint.** At `You:` type `Who is the first president of Singapore?`: a `Tool: wikipedia_summary {'topic': ...}` line, then the answer. Then ask `Why did Jensen Huang resign from Nvidia in Nov 2026?`: it picks `web_search`, because that description says news and anything recent. Same code, no if-statement: the descriptions did the routing. Type `/bye` to quit.

## What just happened

- You wrote no rule for which tool to use. The model chose from the two descriptions.
- These labs keep the code bare, so a failed request shows a Python error. Lab 1G shows how a real tool reports an error the model can read.
- With `auto` the model could answer from memory. The system prompt's rule (check every fact with a tool) makes it look things up, and its training data cannot know November 2026.
- Still a chatbot: the history list carries the conversation, so a follow-up such as "When did he take office?" works and goes to the right tool.
- Still one round per question. A question that needs both tools, one after the other, needs Lab 1E's loop.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | no reference run yet: the chatbot's live run is pending |
| `Lab-01d-Instructions.pdf` | this page as a PDF |

**Checked on 1 Dec 2026**: the reference solution (in `scripts/`) was run offline against a stand-in API; a live run on gpt-6-luna is pending, so `sample-output.txt` holds no run yet. The prompts were written from that solution; Codex's code will differ in detail.
