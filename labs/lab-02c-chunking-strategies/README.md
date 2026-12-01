# Lab 2C: Improve the chunking: cut where the meaning changes

> Topic 2 · Ground the agent's responses with RAG · LO2 (K2, A2) · Small lab 3 of 4 before the main Lab 2E · Chroma + gpt-6-luna · 10 minutes

**Lab 2A cut every 300 characters and sliced rules in half. Semantic chunking reads the policy sentence by sentence and cuts only where the topic changes.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02c.html

## The idea

How you cut the document decides what can be found. **Fixed-size chunking** cuts every N characters and breaks sentences and rules in the middle. **Semantic chunking** embeds each sentence and compares it with the chunk so far: while the meanings stay close, the sentence joins the chunk; when the similarity drops below a threshold, a new chunk starts. Every chunk ends at a sentence and holds one topic.

Watch it first: open the [RAG simulation](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/rag.html?lab=2c) and step through it. No code needed.

## Before you start

- Keep working in the `rag-first-steps` folder from Lab 2A, in the same Codex chat (desktop app or VS Code).
- Behind? Copy the previous lab's finished code from its `scripts/` folder, then run `uv run store.py "test"` once to fill the vector store.

## Step 1 · Write chunking.py

Paste this prompt into Codex:

```text
Create chunking.py. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse, no async. Read hr_policy.txt. Split it into sentences: for every non-empty line, re.split(r"(?<=\.) ", line.strip()), so each heading is a sentence of its own. Create embed = embedding_functions.DefaultEmbeddingFunction() from chromadb.utils (the same small model Chroma uses for search). Start chunks with the first sentence. For each next sentence: embed the last chunk and the sentence together with embed([chunks[-1], sentence]) and work out their cosine similarity with numpy (dot product divided by the two norms). If it is below 0.12, print "cut before" with the sentence and the similarity to two decimal places, and start a new chunk with the sentence; otherwise add the sentence to the last chunk on a new line. Make one id per chunk from its first line in lower case with spaces replaced by hyphens (annual-leave and so on). Open the Chroma client at chroma_db, create the collection hr_semantic with get_or_create_collection and upsert the chunks with those ids. Open the existing collection hr_fixed. Print how many chunks each collection holds and the semantic ids. Then, for the label "FIXED 300 CHARACTERS" with hr_fixed and the label "SEMANTIC CHUNKS" with hr_semantic, query with query_texts=[sys.argv[1]] and n_results=1 and print the label, the id, the distance to two decimal places and the text.
```

Run it in your terminal:

```bash
uv run chunking.py "How many unused leave days carry over, and when do they expire?"
```

**Checkpoint.** Six `cut before` lines, each at a heading such as `REMOTE WORK`, with a similarity under 0.12, then `7 semantic chunks`. The fixed chunk stops at `carry over to the next cal`: the expiry date was cut off into the next chunk. The semantic chunk `annual-leave` ends the rule with `expire on 31 March.` and also holds SICK LEAVE: no cut was made there, because both sections are about leave.

## Step 2 · Feel the difference in an answer

Paste this prompt into Codex:

```text
In ask_hr.py, change the collection name from hr_fixed to hr_semantic. Change nothing else.
```

Run it in your terminal:

```bash
uv run ask_hr.py "How many unused leave days carry over, and when do they expire?"
```

**Checkpoint.** The answer gives both facts, 5 days and 31 March, and cites `annual-leave`: a name a person can read, instead of `chunk-0`.

## What just happened

- Fixed-size chunks are quick to make and know nothing about meaning. A rule split across two chunks may never be retrieved whole.
- Semantic chunks never cut inside a sentence and keep one topic together. The cuts landed on the policy's own headings, found from meaning alone.
- The threshold is your dial. Lower it and ANNUAL LEAVE and SICK LEAVE stay merged; raise it and single rules start to split. The leave chunk scored a slightly larger distance (0.94 against 0.88) because it covers two topics: distance ranks, it does not judge completeness.
- Other strategies: overlap (repeat the last sentence in the next chunk), by Markdown heading, by paragraph, one row per record for invoices.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | a live run |
| `Lab-02c-Instructions.pdf` | this page as a PDF |

**Tested on 1 Dec 2026**: `chunking.py` was run live (Chroma's built-in embedding model on the laptop) and the output saved in `sample-output.txt`. `ask_hr.py` (Agent + Runner) was checked offline against a stand-in model; its live run is pending. Codex's code will differ in detail.
