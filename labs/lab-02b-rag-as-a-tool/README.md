# Lab 2B: Build the RAG: search the policy, then answer

> Topic 2 · Ground the agent's responses with RAG · LO2 (K2, A2) · Small lab 2 of 4 before the main Lab 2E · Chroma + gpt-6-luna · 10 minutes

**An Agent with one new tool, run by Runner as in Lab 1F. The model decides when to search the policy and answers from what comes back.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02b.html

## The idea

**RAG** means retrieve, then generate. You do not paste the whole policy into the prompt. You give the model a `search_policy` tool; it writes a search query, your code runs it against the vector store, and the model answers from the three chunks it gets. `search_policy` is a `@function_tool` on an `Agent`, and `Runner.run_sync` runs the loop, exactly as in Lab 1F.

Watch it first: open the [RAG simulation](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/rag.html?lab=2b) and step through it. No code needed.

## Before you start

- Keep working in the `rag-first-steps` folder from Lab 2A, in the same Codex chat (desktop app or VS Code).
- Behind? Copy the previous lab's finished code from its `scripts/` folder, then run `uv run store.py "test"` once to fill the vector store.

## Step 1 · Write ask_hr.py

Paste this prompt into Codex:

```text
Create ask_hr.py. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse, no async. Load .env and open the collection hr_fixed from chromadb.PersistentClient(path="chroma_db"). Write one function decorated with @function_tool (from agents import Agent, Runner, function_tool): search_policy(query: str) -> str, with the docstring "Search the company HR policy. Use it for any question about leave, claims, remote work or other staff rules." and an Args: line saying query is what to look for in the policy. It prints "tool: search_policy" and the query, runs collection.query(query_texts=[query], n_results=3) and returns the three chunks, each as "[chunk id] text", joined by blank lines. Create the agent over several lines, one argument per line: agent = Agent(name="HR assistant", model="gpt-6-luna", instructions="Answer staff questions from the HR policy only. Name the chunk id you used. If the policy does not say, say so.", tools=[search_policy]). Run it with result = Runner.run_sync(agent, sys.argv[1], max_turns=10) and print result.final_output.
```

Run it in your terminal:

```bash
uv run ask_hr.py "I joined 2 months ago. Can I take annual leave next week?"
```

**Checkpoint.** A `tool: search_policy ...` line with a query the model wrote, then an answer that says leave earned during probation can be taken only after confirmation, and names the chunk ids it used.

## Step 2 · Ask what the policy does not say

Run it in your terminal:

```bash
uv run ask_hr.py "How many days of paternity leave do I get?"
```

**Checkpoint.** The model searches, finds nothing about paternity leave and says the policy does not cover it. It does not invent a number: the instructions told it to answer from the policy only.

## What just happened

- The model wrote the search query. Compare it with the question you typed: it added words such as *probation*.
- The answer came from two chunks, PROBATION and ANNUAL LEAVE. One retrieval, several facts combined.
- The **chunk ids are the citation**. A reader can open the chunk and check the answer.
- The model never saw the whole document, only the three chunks your tool returned. What retrieval misses, the model cannot know.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | a live run |
| `Lab-02b-Instructions.pdf` | this page as a PDF |

**Checked on 1 Dec 2026**: `ask_hr.py` (Agent + Runner, in `scripts/`) was run offline against a stand-in model; a live run on gpt-6-luna is pending. `sample-output.txt` holds a live run of an earlier `ask_hr.py` that ran the same loop without the Agents SDK: the same tool, instructions and printed lines. Codex's code will differ in detail.
