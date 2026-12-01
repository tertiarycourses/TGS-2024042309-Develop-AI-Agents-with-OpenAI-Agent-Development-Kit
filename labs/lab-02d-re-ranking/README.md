# Lab 2D: Improve the ranking: re-rank the search results

> Topic 2 · Ground the agent's responses with RAG · LO2 (K2, A2) · Small lab 4 of 4 before the main Lab 2E · Chroma + gpt-6-luna · 10 minutes

**Vector search is fast and rough. A re-ranker reads the question and each passage together and puts the right one on top.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02d.html

## The idea

Vector search compares two lists of numbers made separately, so it can rank a passage first because it merely sounds similar. **Re-ranking** adds a second step: fetch a wider set (here 5), then let a model that reads the question and each passage together put them in order. You keep only the top one or two.

Watch it first: open the [RAG simulation](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/rag.html?lab=2d) and step through it. No code needed.

## Before you start

- Keep working in the `rag-first-steps` folder from Lab 2A, in the same Codex chat (desktop app or VS Code).
- Behind? Copy the previous lab's finished code from its `scripts/` folder, then run `uv run store.py "test"` once to fill the vector store.

## Step 1 · Write rerank.py

Paste this prompt into Codex:

```text
Create rerank.py. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse, no async. Load .env and open the collection hr_semantic. Take the question from sys.argv[1]. Step 1: results = collection.query(query_texts=[question], n_results=5); keep the ids and the documents and print "vector search order:" and the ids. Step 2: build one string with the five passages numbered from 0 ("0: text", blank line, "1: text" and so on). Create a second agent over several lines, one argument per line: ranker = Agent(name="Re-ranker", model="gpt-6-luna", instructions="Rank the passages by how well they answer the question, best first. Reply with a JSON list of the passage numbers only."), with no tools. Run it with Runner.run_sync(ranker, input) where input is "Question: " plus the question, a blank line and the numbered passages. Read the order with json.loads(result.final_output). Print "re-ranked order:" and the ids in the new order, then print the best passage.
```

Run it in your terminal:

```bash
uv run rerank.py "If I quit, do I have to pay anything back?"
```

**Checkpoint.** Vector search puts `resignation` first and `training` second. The re-ranked order should put `training` first: it is the chunk that says you repay a sponsored course fee.

## Step 2 · Try a second question

Run it in your terminal:

```bash
uv run rerank.py "Do I get paid for working late?"
```

**Checkpoint.** Vector search starts with `remote-work`; the re-ranker should move `overtime` to the top.

## What just happened

- Step 1 is cheap and looks at everything. Step 2 is slow and looks at five passages. Together: wide, then careful.
- The word *quit* sits near *resignation* in meaning, so vector search ranked that section first. The answer was in TRAINING.
- Here the re-ranker is gpt-6-luna. Production systems often use a dedicated re-ranking model, which is cheaper per passage.
- Re-ranking costs one more model call per question. Use it when the first result is often wrong, and measure before and after.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | a live run |
| `Lab-02d-Instructions.pdf` | this page as a PDF |

**Live run pending.** On 1 Dec 2026 the vector-search step was run live on the semantic chunks: `['resignation', 'training', 'probation', 'annual-leave', 'expense-claims']` for the first question. The re-rank step needs gpt-6-luna and no working key was available after Lab 2C moved to semantic chunks; `sample-output.txt` holds the earlier live run on Lab 2C's previous one-chunk-per-section store (its ids include `sick-leave`), made with an earlier `rerank.py` that called the model without the Agents SDK (same prompt and printed lines). `rerank.py` (Agent + Runner) was checked offline against a stand-in model.
