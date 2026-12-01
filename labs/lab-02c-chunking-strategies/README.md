# Lab 2C: Change the chunking and watch retrieval change

> Topic 2 · RAG · LO2 (K2, A2) · Small lab 3 of 4 before the main Lab 2E · Chroma + gpt-6-luna · 10 minutes

**Same policy, same question, two ways of cutting. One returns half a rule; the other returns the whole section.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02c.html

## The idea

How you cut the document decides what can be found. **Fixed-size chunking** cuts every N characters and breaks sentences and rules in the middle. **Structure-based chunking** cuts where the document's own sections end, so each chunk holds one complete topic.

Watch it first: open the [RAG simulation](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/rag.html?lab=2c) and step through it. No code needed.

## Before you start

- Keep working in the `rag-first-steps` folder from Lab 2A, in the same Codex chat (desktop app or VS Code).
- Behind? Copy the previous lab's finished code from its `scripts/` folder, then run `uv run store.py "test"` once to fill the vector store.

## Step 1 · Write chunking.py

Paste this prompt into Codex:

```text
Create chunking.py. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse, no async. Read hr_policy.txt. Split it into sections on blank lines: sections = text.strip().split("\n\n"). Build one id per section from its first line in lower case with spaces replaced by hyphens (annual-leave, sick-leave and so on). Open the Chroma client at chroma_db, create the collection hr_sections with get_or_create_collection and upsert the sections with those ids. Open the existing collection hr_fixed. Print how many chunks each collection holds. Then, for the label "FIXED 300 CHARACTERS" with hr_fixed and the label "ONE CHUNK PER SECTION" with hr_sections, query with query_texts=[sys.argv[1]] and n_results=1 and print the label, the id, the distance to two decimal places and the text.
```

Run it in your terminal:

```bash
uv run chunking.py "How many unused leave days carry over, and when do they expire?"
```

**Checkpoint.** The fixed chunk stops at `carry over to the next cal`: the expiry date was cut off into the next chunk. The section chunk ends with `expire on 31 March.` and has the smaller distance.

## Step 2 · Feel the difference in an answer

Paste this prompt into Codex:

```text
In ask_hr.py, change the collection name from hr_fixed to hr_sections. Change nothing else.
```

Run it in your terminal:

```bash
uv run ask_hr.py "How many unused leave days carry over, and when do they expire?"
```

**Checkpoint.** The answer gives both facts, 5 days and 31 March, and cites `annual-leave`: a name a person can read, instead of `chunk-0`.

## What just happened

- Fixed-size chunks are quick to make and know nothing about meaning. A rule split across two chunks may never be retrieved whole.
- Section chunks keep one topic together and give you readable ids for citations.
- Chunks that are too big bring their own problem: one chunk matches every question a little and wastes tokens.
- Other strategies: overlap (repeat the last sentence in the next chunk), by sentence or paragraph, by Markdown heading, one row per record for invoices.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | a live run |
| `Lab-02c-Instructions.pdf` | this page as a PDF |

**Tested on 1 Dec 2026**: the reference solution (in `scripts/`) was run live (Chroma's built-in embedding model on the laptop; gpt-6-luna for the answers) and the output saved in `sample-output.txt`. The prompts were written from that solution; Codex's code will differ in detail.
