# Lab 2A: Upload a policy to a vector store

> Topic 2 · Ground the agent's responses with RAG · LO2 (K2, A2) · Small lab 1 of 4 before the main Lab 2E · Chroma + gpt-6-luna · 10 minutes

**Load one HR policy into Chroma and ask it a question. No model, no API key: only a search that understands meaning.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02a.html

## The idea

A **vector store** keeps each piece of text beside its **embedding**: a list of numbers that stands for its meaning. To search, it embeds your question the same way and returns the pieces whose numbers sit closest. Cutting the document into pieces is called **chunking**. This lab cuts every 300 characters, the crudest way there is.

Watch it first: open the [RAG simulation](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/rag.html?lab=2a) and step through it. No code needed.

## Before you start

- Open Codex in a new, empty folder called `rag-first-steps`. ChatGPT desktop app: sign in, choose **Codex**, open the folder as a local project and start a **New chat**. VS Code: open the folder, then the Codex extension's chat.
- Have your OpenAI API key ready. You paste it into `.env` yourself, never into the chat.

## Step 1 · Set up the project

Paste this prompt into Codex:

```text
Set up this empty folder as a Python project for a first-steps lab on RAG (retrieval-augmented generation).
1. Check that uv is installed (run `uv --version`). If it is missing, install it:
   macOS or Linux: curl -LsSf https://astral.sh/uv/install.sh | sh
   Windows (PowerShell): powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
   If uv is still not found after installing, use its full path (~/.local/bin/uv, or %USERPROFILE%\.local\bin\uv.exe on Windows) for the rest of this chat.
2. Run `uv init --bare`, then `uv add chromadb openai openai-agents python-dotenv`.
3. Create .gitignore with: .env, .venv/, __pycache__/, chroma_db/
4. Create .env.example with one line: OPENAI_API_KEY=paste-your-key-here
   If .env does not exist yet, create it with the same line. After that, never open, print or ask me for .env or my key.
5. Create AGENTS.md with these project rules:
   - Vector store: Chroma, chromadb.PersistentClient(path="chroma_db"), with Chroma's built-in embedding model (no embedding API key).
   - Model: gpt-6-luna through the OpenAI Agents SDK: an Agent(name=..., model="gpt-6-luna", instructions=..., tools=[...]) written one argument per line, run with Runner.run_sync(agent, input); read result.final_output. Tools are plain functions decorated with @function_tool. Never pass temperature or top_p.
   - Load .env with python-dotenv. Run Python with `uv run`.
   - Keep every script short and plain: no try/except, no classes, no helper functions, no argparse, no async.
   - Never open, print or ask for .env or the API key.
6. Create hr_policy.txt with exactly the text below, keeping the blank line between sections.

ANNUAL LEAVE
Full-time staff earn 14 days of annual leave in their first year. The entitlement rises by one day for each completed year of service, up to a maximum of 21 days. Apply in the HR portal at least 5 working days before the first day of leave. Up to 5 unused days carry over to the next calendar year and expire on 31 March.

SICK LEAVE
Staff get 14 days of paid outpatient sick leave and 60 days of paid hospitalisation leave each year, after 3 months of service. Send your medical certificate to HR within 2 working days of returning to work. Sick leave without a medical certificate is treated as unpaid leave.

REMOTE WORK
Staff may work from home up to 2 days a week with their manager's approval. Tuesdays are office days for everyone. You must be reachable on Teams between 10 am and 4 pm on a remote day. Remote work from outside Singapore needs written approval from HR at least 14 days ahead.

EXPENSE CLAIMS
Submit expense claims in the finance portal within 30 days of the purchase, with the receipt attached. Claims above $500 need approval from your head of department before you spend. Taxi fares are claimable only after 10 pm or when carrying company equipment. Approved claims are paid with the next month's salary.

PROBATION
New staff serve a probation period of 3 months. During probation either side may end the contract with 1 week of notice. Annual leave earned during probation can be taken only after confirmation. Your manager reviews your performance in week 10 and tells you the result in writing.

TRAINING
Each staff member has a training budget of $1,200 a year. Courses that cost more than the budget need the approval of the HR director. If you resign within 6 months of finishing a sponsored course that cost more than $1,000, you repay the course fee in full.

OVERTIME
Staff earning up to $2,600 a month are paid 1.5 times their hourly rate for overtime. Overtime must be approved by your manager before the work is done. Staff above that salary take time off in lieu, hour for hour, within 3 months.

RESIGNATION
After confirmation, the notice period is 1 month. Hand your resignation letter to your manager and copy HR. Return your laptop and access card on your last day. Unused annual leave is paid out with your final salary.

7. Make VS Code run every terminal in this project's .venv.
   Create .vscode/settings.json with "python.defaultInterpreterPath" set to the .venv Python (.venv/bin/python on macOS or Linux, .venv\Scripts\python.exe on Windows), "python.terminal.activateEnvironment": true and "python.terminal.activateEnvInCurrentTerminal": true.
   Create .vscode/extensions.json recommending "ms-python.python".
   Create .vscode/tasks.json with one shell task labelled "Lab terminal (.venv)" that runs when the folder opens ("runOptions": {"runOn": "folderOpen"}, "presentation": {"panel": "dedicated", "focus": true}). Its command is `source .venv/bin/activate && exec "$SHELL" -i` on macOS or Linux, and `powershell -NoExit -ExecutionPolicy Bypass -File .venv\Scripts\Activate.ps1` on Windows (write each backslash as \\ inside the JSON).

Then show me the file tree. Tell me to reopen this folder in VS Code (File > Open Recent), click Allow if VS Code asks about automatic tasks, and install the recommended Python extension if VS Code offers it.
Then tell me to open .env in the editor and paste my OpenAI API key.
```

**Checkpoint.** You see `pyproject.toml`, `uv.lock`, `.gitignore`, `.env.example`, `AGENTS.md` and `hr_policy.txt` (eight sections, ANNUAL LEAVE to RESIGNATION). The `.venv/` and `.vscode/` folders are there too. Reopen the folder in VS Code and click **Allow** for the automatic task: the **Lab terminal (.venv)** opens with `.venv` active. Check it with `which python` (Windows: `where python`): the path ends inside `.venv`. Open `.env` in your editor and paste your OpenAI API key. You need it from Lab 2B.

## Step 2 · Write store.py

Paste this prompt into Codex:

```text
Create store.py. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse, no async. Read hr_policy.txt into text. Cut it into chunks of 300 characters with a list comprehension over range(0, len(text), 300). Open client = chromadb.PersistentClient(path="chroma_db") and collection = client.get_or_create_collection("hr_fixed"). Store the chunks with collection.upsert, using the ids chunk-0, chunk-1 and so on, and documents=chunks. Print collection.count() and "chunks in the vector store". Then run results = collection.query(query_texts=[sys.argv[1]], n_results=3) and, for each of the three results, print its id, its distance to two decimal places and its text.
```

Run it in your terminal:

```bash
uv run store.py "How many days can I work from home?"
```

**Checkpoint.** `8 chunks in the vector store`, then three chunks. The first is the one that holds REMOTE WORK, with the smallest distance. The first run downloads Chroma's small embedding model (about 80 MB) and takes a minute.

## Step 3 · Ask in other words

Run it in your terminal:

```bash
uv run store.py "Am I allowed to do my job from my flat?"
```

**Checkpoint.** The REMOTE WORK chunk still comes first, although the question shares almost no words with the policy. That is **semantic search**: a match on meaning.

## What just happened

- `upsert` embedded each chunk for you. Chroma ran a small embedding model on your laptop: 384 numbers per chunk.
- **Distance** measures how far apart two meanings are. Smaller is closer. It is a ranking, never a percentage of truth.
- Look at where the chunks start and end: `reated as unpaid leave.` A cut every 300 characters slices sentences in half. Lab 2C fixes that.
- No large language model ran. Retrieval is a search step; the model comes in Lab 2B.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | a live run |
| `Lab-02a-Instructions.pdf` | this page as a PDF |

**Tested on 1 Dec 2026**: the reference solution (in `scripts/`) was run live (Chroma's built-in embedding model on the laptop) and the output saved in `sample-output.txt`. The prompts were written from that solution; Codex's code will differ in detail.
