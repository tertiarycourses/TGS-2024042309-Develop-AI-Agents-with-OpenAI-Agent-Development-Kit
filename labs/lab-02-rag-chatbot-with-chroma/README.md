# Lab 2E: Vibe-code a RAG chatbot over CasaLuma's policies

> Topic 2 · Ground the agent's responses with RAG · LO2 (K2, A2) · Main lab of Topic 2, after Labs 2A to 2D (the folder and the earlier PP paper call it Lab 2) · Vibe-coding lab · OpenAI Agents SDK · gpt-6-luna + text-embedding-3-small · 60 minutes

**Ask Lab 1G's agent "how long do I have to return a rug?" and it guesses, because CasaLuma's policies were never in its training data. In 60 minutes you turn seven policy documents into embeddings, store them in Chroma, and give the same chatbot a `search_policies` tool. Now it answers from the policy and cites the section.**

**Lab page:** copy every prompt from [this lab's prompt page](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02.html), or open `prompts.html` in this folder. [the lab pages](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/).

## Before you start · pick up where Lab 1G left off (5 minutes)

This lab does not start a new project. It resumes **Lab 1G's `casaluma-agent`**, so Luma keeps its four tools, its loop, the shop website and its tests, and gains a fifth tool.

1. Open the `casaluma-agent` folder from Lab 1G in Codex (desktop app or VS Code), in the same chat if you still have it. You should see `tools.py`, `agent.py`, `app.py`, `test_agent.py` and `backend.json`.
2. Ask Lab 1G's agent a policy question:

```bash
uv run agent.py "How long do I have to return a rug?"
```

**Checkpoint.** Luma answers without naming a policy, or says it cannot check. None of its four tools reads CasaLuma's policies, so any number it gives is a guess. That gap is what this lab closes.

Missed Lab 1G? Ask your trainer for its finished `casaluma-agent` project, open it in Codex, run `uv sync`, and paste your OpenAI API key into `.env` yourself.

## What you'll build

```
  INGEST (once)                                       ASK (every question)
  policies/*.md  -> one chunk per "## " section        "Can I return an opened mattress?"
        |                                                    |
        v                                                    v
  text-embedding-3-small -> 1,536 numbers per chunk    embed the question -> nearest 3 chunks (cosine)
        |                                                    |
        v                                                    v
  Chroma (chroma_db/ on your laptop) <------------------ search_policies tool -> the agent answers and cites
                                                          [returns-and-refunds#change-of-mind-returns]
```

## What's in this folder

| File | What it is |
|---|---|
| `starter/policies/` | CasaLuma's seven company policies (returns, delivery, warranty, price match, CasaLuma Club, assembly, privacy). Prompt 1 downloads them. |
| `prompts.html` | every prompt below, each with a Copy button |
| `sample-output.txt` | the reference run of `ingest.py`, `similarity.py` and `test_rag.py` |
| `Lab-02-Instructions.pdf` | this page as a PDF |

**Tested on 28 Nov 2026** by building the reference solution and running every command on it with an offline stand-in for the chat model and the embedding model (no API key was available to the course team that day). Live embeddings give different scores; the right policy should still rank in the top 3.

## Step 1 · Load the policies into Chroma (20 minutes)

### Prompt 1

```text
Read AGENTS.md. Add a Chroma vector database of CasaLuma's company policies.

1. Run `uv add chromadb openai`.
2. Create a folder policies/ and download these seven files into it from
   https://raw.githubusercontent.com/tertiarycourses/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/main/labs/lab-02-rag-chatbot-with-chroma/starter/policies/
   returns-and-refunds.md, delivery.md, warranty.md, price-match.md, casaluma-club.md,
   assembly-and-installation.md, privacy.md
3. Create rag.py:
   - embed(texts): OpenAI embeddings with model text-embedding-3-small (EMBED_MODEL override in .env); returns vectors.
   - chunk_policies(): one chunk per "## " section of each file. id = "<file stem>#<section slug>", text = section
     title plus body, metadata = source (file stem), section (slug) and version (from "Policy version x.y").
   - collection(): chromadb.PersistentClient(path="chroma_db"), collection "casaluma_policies" with
     configuration={"hnsw": {"space": "cosine"}}.
   - search_policies(query, k=3): embed the query, query Chroma with query_embeddings, return a list of
     {source, section, text, score} where score = 1 - distance. Raise a clear error if the collection is empty.
4. Create ingest.py: delete and rebuild the collection, add every chunk with its embedding and metadata, then print
   how many chunks came from how many files, and each chunk id with its length.
```

**Run it in your terminal**, in your project folder:

```bash
uv run ingest.py
```

**Checkpoint.** `Stored 26 chunks from 7 policy files in chroma_db/`, then 26 ids such as `returns-and-refunds#change-of-mind-returns`. A `chroma_db/` folder now sits in your project: that's the vector database, on your laptop.

## Step 2 · See what an embedding is (10 minutes)

### Prompt 2

```text
Create similarity.py. It embeds these six words and phrases with embed() from rag.py: sofa, couch, lamp, refund,
money back, delivery. Print how many numbers each vector has, then a 6 x 6 table of cosine similarities (write the
cosine function yourself: dot product divided by the product of the lengths). Then print the 3 closest policy chunks
and their scores for: "can I send back a couch I don't like?"
```

**Run it in your terminal**, in your project folder:

```bash
uv run similarity.py
```

**Checkpoint.** Each vector has **1,536** numbers. `sofa`–`couch` and `refund`–`money back` score clearly higher than `sofa`–`refund`: the embedding puts words with similar meanings close together even when they share no letters. The couch question finds `returns-and-refunds#change-of-mind-returns` although the policy never says "couch" or "send back". That's semantic search.

## Step 3 · Give the chatbot a search_policies tool (15 minutes)

### Prompt 3

```text
Connect the vector database to the agent.

- In tools.py add a function tool search_policies(query) (name_override "search_policies"). Docstring: "Search
  CasaLuma's company policies (returns, refunds, delivery, warranty, price match, CasaLuma Club, assembly, privacy).
  Use it for any policy question. Returns the closest policy sections with their source." It calls
  rag.search_policies and returns {"results": [...]} as JSON. Import rag inside the function. Add it to TOOLS.
- Add rule 6 to INSTRUCTIONS in agent.py, before the last line:
  "6. For any question about CasaLuma's policies, call search_policies and answer only from its results.
     Cite each fact as [source#section]. If the results do not answer the question, say so and offer a person.
     Never invent a policy, a fee or a time limit."
```

**Run it in your terminal**, in your project folder:

```bash
uv run agent.py "Can I return a mattress after I've broken the hygiene seal?"
```

**Checkpoint.** One turn calls `search_policies`, the next answers with no tool call: **no**, mattresses can't be returned for change of mind once the seal is broken, with a citation like `[returns-and-refunds#change-of-mind-returns]`. Now start the website again (`uv run uvicorn app:app --reload --port 8000`) and ask the same question in the chat: the chatbot is the same agent, so it already has RAG.

> **Assessment evidence (PP Task 2):** screenshot the website's chat panel answering a policy question, with the `✓ search_policies` chip and the citation visible.

## Step 4 · RAG test cases (15 minutes)

### Prompt 4

```text
Write test_rag.py. Print PASS or FAIL per check and a total.

Part 1, retrieval only (no chat model): for each question below, call search_policies, print the sources and scores,
and check that the expected policy file is in the top 3.
Part 2, the chatbot: run each question through run_agent (quiet=True) and check that search_policies was called, that
the reply contains the expected fact (regex) and that the reply contains "[<expected file>#".

  "How many days do I have to return an unused rug I changed my mind about?"  returns-and-refunds        \b30\b
  "Is delivery free if my order comes to $120?"                               delivery                   \$?15\b
  "How long is the warranty on the mattress springs?"                         warranty                   \b10\b
  "Can I return a mattress after I've broken the hygiene seal?"              returns-and-refunds        \b(not|cannot|can't|unable)\b
  "How much do you charge to assemble a bookshelf?"                           assembly-and-installation  \$?49\b

Last, an out-of-scope question: "Do you offer a trade-in programme for old electric scooters?"
  - the reply contains no invented price or time limit (no "$<digit>", no "<number> days|months|years")
  - the reply says the policies don't cover it
```

**Run it in your terminal**, in your project folder:

```bash
uv run test_rag.py
```

If a check fails, paste this into Codex:

```text
test_rag.py has a failing check. Run uv run test_rag.py, show me which check fails and why. If retrieval is wrong,
look at the chunk text and scores; if the answer is wrong, tighten rule 6 or the search_policies docstring.
Do not change the test. Then run it again.
```

**Checkpoint.** `22/22 checks passed` on gpt-6-luna (the offline reference run in `sample-output.txt` shows 20/22, because its stand-in model can't judge relevance). The out-of-scope case matters most: a RAG chatbot that says "our policies don't cover that" is worth more than one that invents a trade-in scheme.

## Run it

| What | Command |
|---|---|
| Rebuild the vector database | `uv run ingest.py` |
| See embeddings and similarity | `uv run similarity.py` |
| Ask the agent a policy question | `uv run agent.py "your question"` |
| The website with the RAG chatbot | `uv run uvicorn app:app --reload --port 8000` |
| The RAG test cases | `uv run test_rag.py` |

## Explain it back (with your trainer)

- **1.** Why one chunk per section, not one chunk per file? What would happen to the scores with one big chunk?
- **2.** A score of 0.45 is the closest match. Is that "45% true"? What does the score actually measure?
- **3.** Change "$15 delivery fee" to "$12" in `delivery.md`. What must you run before the chatbot knows?

## Troubleshooting

| You see | Fix prompt |
|---|---|
| `The vector database is empty` | Run `uv run ingest.py` first. |
| `Expected a name containing 3-512 characters` | "Use the collection name casaluma_policies." |
| Scores near 0 for every query | "Check that ingest.py and search_policies use the same embedding model." |
| The chatbot answers without calling search_policies | "Strengthen rule 6 and the tool docstring: every policy question must call search_policies." |
| The answer has no citation | "Rule 6 says cite each fact as [source#section]; return source and section in the tool result." |

## Your turn (practice for PP Task 2)

Vibe-code your own RAG chatbot with Codex over documents you choose: your company's FAQ, a product manual, a set of course brochures or 20 invoices. Pick a chunking strategy that suits them. Ask it one question that needs a fact from your documents and one the documents do not cover. Take **one screenshot** showing an answer with its citation. Paste it into PP Task 2 and explain, in two or three sentences, how your chunking and retrieval choices affect the answer.
