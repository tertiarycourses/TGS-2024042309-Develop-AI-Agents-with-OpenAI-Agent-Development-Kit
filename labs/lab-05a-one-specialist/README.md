# Lab 5A: One coordinator, one specialist

> Topic 5 · Build a multi-agent system · LO5 (K6, A6) · Small lab 1 of 3 before the main Lab 5D · gpt-6-luna · 8 minutes

**The smallest multi-agent system: a coordinator that hands one job to a researcher and writes the answer from what comes back.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05a.html

## The idea

A **subagent** is an agent used as a tool by another agent. The coordinator never searches the web itself: it asks the researcher, who has the search tool and its own instructions, and gets back a short summary. `agent.as_tool()` turns an agent into a tool in one line.

## Before you start

- Open Codex in a new, empty folder called `agents-first-steps`. ChatGPT desktop app: sign in, choose **Codex**, open the folder as a local project and start a **New chat**. VS Code: open the folder, then the Codex extension's chat.
- Have your API keys ready. You paste them into `.env` yourself, never into the chat.

## Step 1 · Set up the project

Paste this prompt into Codex:

```text
Set up this empty folder as a Python project for a first-steps lab on multi-agent systems.
1. Check that uv is installed (run `uv --version`). If it is missing, install it:
   macOS or Linux: curl -LsSf https://astral.sh/uv/install.sh | sh
   Windows (PowerShell): powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
   If uv is still not found after installing, use its full path (~/.local/bin/uv, or %USERPROFILE%\.local\bin\uv.exe on Windows) for the rest of this chat.
2. Run `uv init --bare`, then `uv add openai openai-agents python-dotenv httpx`.
3. Create .gitignore with: .env, .venv/, __pycache__/
4. Create .env.example with these lines:
   OPENAI_API_KEY=paste-your-key-here
   FIRECRAWL_API_KEY=paste-your-key-here
   WIKIPEDIA_CONTACT=your-email@example.com
   If .env does not exist yet, create it with the same lines. After that, never open, print or ask me for .env or my keys.
5. Create AGENTS.md with these project rules:
   - Model: gpt-6-luna. Never pass temperature or top_p.
   - Use the OpenAI Agents SDK: an Agent(...) written one argument per line, run with Runner.run_sync (or await Runner.run); tools are plain functions decorated with @function_tool.
   - Load .env with python-dotenv. Run Python with `uv run`.
   - Keep every script short and plain: no try/except, no classes, no helper functions, no argparse.
   - Never open, print or ask for .env or the API keys.

6. Make VS Code run every terminal in this project's .venv.
   Create .vscode/settings.json with "python.defaultInterpreterPath" set to the .venv Python (.venv/bin/python on macOS or Linux, .venv\Scripts\python.exe on Windows), "python.terminal.activateEnvironment": true and "python.terminal.activateEnvInCurrentTerminal": true.
   Create .vscode/extensions.json recommending "ms-python.python".
   Create .vscode/tasks.json with one shell task labelled "Lab terminal (.venv)" that runs when the folder opens ("runOptions": {"runOn": "folderOpen"}, "presentation": {"panel": "dedicated", "focus": true}). Its command is `source .venv/bin/activate && exec "$SHELL" -i` on macOS or Linux, and `powershell -NoExit -ExecutionPolicy Bypass -File .venv\Scripts\Activate.ps1` on Windows (write each backslash as \\ inside the JSON).

Then show me the file tree. Tell me to reopen this folder in VS Code (File > Open Recent), click Allow if VS Code asks about automatic tasks, and install the recommended Python extension if VS Code offers it.
Then tell me to open .env in the editor and paste my keys.
```

**Checkpoint.** You see `pyproject.toml`, `uv.lock`, `.gitignore`, `.env.example` and `AGENTS.md`. The `.venv/` and `.vscode/` folders are there too. Reopen the folder in VS Code and click **Allow** for the automatic task: the **Lab terminal (.venv)** opens with `.venv` active. Check it with `which python` (Windows: `where python`): the path ends inside `.venv`. Open `.env` in the editor and paste your keys.

## Step 2 · Bring back the web tools

Paste this prompt into Codex:

```text
Create tools.py with two plain functions. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse. Load .env with python-dotenv at the top. web_search(query: str) -> str sends httpx.post("https://api.firecrawl.dev/v2/search", headers={"Authorization": "Bearer " + os.environ["FIRECRAWL_API_KEY"]}, json={"query": query, "limit": 3}, timeout=30) and returns json.dumps of the title, url and description of each result in response.json()["data"]["web"]. wikipedia_summary(topic: str) -> str sends httpx.get to https://en.wikipedia.org/api/rest_v1/page/summary/ plus the topic with spaces replaced by underscores, with follow_redirects=True, timeout=30 and the header User-Agent set to "CourseLab/1.0 (" + os.environ["WIKIPEDIA_CONTACT"] + ")", and returns json.dumps of the page's title and extract. (These are the two tools from Labs 1C and 1D.)
```

**Checkpoint.** `tools.py` holds `web_search` and `wikipedia_summary`.

## Step 3 · Write one_specialist.py

Paste this prompt into Codex:

```text
Create one_specialist.py with the OpenAI Agents SDK. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse. Load .env. Wrap tools.web_search in a function web_search(query: str) -> str decorated with @function_tool. researcher = Agent(name="Researcher", model="gpt-6-luna", instructions="Research the question with web_search. Reply with 3 short findings, each with its source URL.", tools=[web_search]). coordinator = Agent(name="Coordinator", model="gpt-6-luna", instructions="You lead a research team. Send the question to the researcher, then answer in 3 sentences and list the source URLs.", tools=[researcher.as_tool(tool_name="researcher", tool_description="Researches one question on the web and returns findings with source URLs.")]). Run result = Runner.run_sync(coordinator, sys.argv[1]) and print result.final_output.
```

Run it in your terminal:

```bash
uv run one_specialist.py "What did Singapore announce about AI in Budget 2026?"
```

**Checkpoint.** Three sentences and a list of source URLs. The coordinator has no search tool: every fact came through the researcher.

## What just happened

- **Hub and spoke**: the coordinator is the hub; each specialist is a spoke. Spokes never talk to each other, only to the hub.
- The researcher's search results stay in the researcher's run. The coordinator receives only its short summary: its context stays clean.
- Each agent has its own instructions and tools. Narrow agents are easier to test than one agent that does everything.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | runs of the reference solution (model runs marked pending until recorded) |
| `Lab-05a-Instructions.pdf` | this page as a PDF |

**Reference solution written and checked on 1 Dec 2026.** The prompts were written from it; Codex's code will differ in detail. Model runs not yet recorded are marked pending in `sample-output.txt`.
