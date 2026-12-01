# Lab 5D: Vibe-code a multi-agent research team that writes a Word report

> Topic 5 · Multi-Agent System · LO5 (K6, A6) · Main lab of Topic 5, after Labs 5A to 5C · Vibe-coding lab · OpenAI Agents SDK · gpt-6-luna · 75 minutes

**Be the manager of your own AI research department. Give it any topic: "AI agents in Singapore retail banking", "market research on home-bakery businesses", your own business question. A coordinator splits it into sub-questions, a researcher searches the web with Firecrawl for each one, a checker looks for gaps, and a reporter writes a formatted Word document with every source cited. You don't write the code: you write the prompts, read what comes back, and run it.**

**Lab page:** copy every prompt from [this lab's prompt page](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05.html) (one Copy button per prompt), or open `prompts.html` in this folder.

This is a **new project**, not CasaLuma's agent. Make a fresh folder for it.

## What you'll build

```
  uv run team.py "AI agents in Singapore retail banking"
        |
        v
  Coordinator (the hub). It never searches or writes: it plans and delegates.
        |  1. splits the topic into 3 sub-questions
        |
        +--> Researcher  (one call per sub-question; tool: web_search via Firecrawl)
        +--> Checker     (any finding without a source? any empty sub-question?)
        +--> Reporter    (tool: save_word_report -> report.docx)
        |
        v
  report.docx: title, summary, one section per sub-question, sources under
  each section, and a table of every source.   Trace: platform.openai.com/traces
```

Every piece is something you built on its own earlier: the web search tool (Lab 1C), an agent as a tool (Lab 5A), decompose and delegate (Lab 5B), a trace of the run (Lab 5C).

## Before you start (5 minutes)

- **Open Codex in a new, empty folder** called `research-team`. ChatGPT desktop app: sign in, choose **Codex**, open the folder as a local project and start a **New chat**. VS Code: open the folder, then the Codex extension's chat.
- **Have two keys ready:** your OpenAI API key and your Firecrawl API key (firecrawl.dev → sign up → **API Keys**; it starts with `fc-`). You paste them into `.env` yourself, never into the chat.

**You run the code yourself.** A prompt writes the code; the command under **Run it in your terminal** runs it. If the output doesn't match the Checkpoint, paste it back into the Codex chat.

## Step 1 · Set up the project

Paste this prompt into Codex:

```text
Set up this empty folder as a Python project for a multi-agent research team built with the OpenAI Agents SDK.
1. Check that uv is installed (run `uv --version`). If it is missing, install it:
   macOS or Linux: curl -LsSf https://astral.sh/uv/install.sh | sh
   Windows (PowerShell): powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
   If uv is still not found after installing, use its full path (~/.local/bin/uv, or %USERPROFILE%\.local\bin\uv.exe on Windows) for the rest of this chat.
2. Run `uv init --bare`, then `uv add openai openai-agents python-dotenv httpx python-docx`.
3. Create .gitignore with: .env, .venv/, __pycache__/, report.docx
4. Create .env.example with three lines:
   OPENAI_API_KEY=paste-your-key-here
   FIRECRAWL_API_KEY=paste-your-key-here
   WIKIPEDIA_CONTACT=your-email@example.com
   If .env does not exist yet, create it with the same three lines. After that, never open, print or ask me for .env or my keys.
5. Create AGENTS.md with these project rules:
   - Every agent uses the model gpt-6-luna. Never pass temperature or top_p.
   - Use the OpenAI Agents SDK: Agent, Runner.run_sync, function_tool and agent.as_tool(). Load .env with python-dotenv.
   - Keep the code plain: no classes, no try/except, no async.
   - Traceability: after every change, append one line to CHANGELOG.md (date and time, what I asked for, files changed, the test command and its result), then make one git commit. Run `git init` first if needed.
   - Never open, print or ask for .env or the API keys.

6. Make VS Code run every terminal in this project's .venv.
   Create .vscode/settings.json with "python.defaultInterpreterPath" set to the .venv Python (.venv/bin/python on macOS or Linux, .venv\Scripts\python.exe on Windows), "python.terminal.activateEnvironment": true and "python.terminal.activateEnvInCurrentTerminal": true.
   Create .vscode/extensions.json recommending "ms-python.python".
   Create .vscode/tasks.json with one shell task labelled "Lab terminal (.venv)" that runs when the folder opens ("runOptions": {"runOn": "folderOpen"}, "presentation": {"panel": "dedicated", "focus": true}). Its command is `source .venv/bin/activate && exec "$SHELL" -i` on macOS or Linux, and `powershell -NoExit -ExecutionPolicy Bypass -File .venv\Scripts\Activate.ps1` on Windows (write each backslash as \\ inside the JSON).

Then show me the file tree. Tell me to reopen this folder in VS Code (File > Open Recent), click Allow if VS Code asks about automatic tasks, and install the recommended Python extension if VS Code offers it.
Then tell me to open .env in the editor and paste my keys.
```

**Checkpoint.** You see `pyproject.toml`, `uv.lock`, `.gitignore`, `.env.example` and `AGENTS.md`. The `.venv/` and `.vscode/` folders are there too. Reopen the folder in VS Code and click **Allow** for the automatic task: the **Lab terminal (.venv)** opens with `.venv` active. Check it with `which python` (Windows: `where python`): the path ends inside `.venv`. Open `.env` in the editor and paste both keys.

## Step 2 · The two tools: web search and the Word report

Paste this prompt into Codex:

```text
Create two plain Python files. No AI in either file.
1. web_tools.py: load .env with python-dotenv. web_search(query: str) -> str sends
   httpx.post("https://api.firecrawl.dev/v2/search", headers={"Authorization": "Bearer " + os.environ["FIRECRAWL_API_KEY"]},
   json={"query": query, "limit": 3}, timeout=30) and returns json.dumps of the title, url and description of each result
   in response.json()["data"]["web"].
2. word_report.py with python-docx: save_report(title, summary, sections, path="report.docx"), where sections is a list
   of {"heading": str, "text": str, "sources": [url, ...]}. The document has: the title as a level-0 heading; an italic line
   "Research report · <today's date> · written by a team of AI agents"; a "Summary" heading and the summary; one numbered
   level-1 heading per section with its text and its source URLs as a bulleted list in teal (2F6F6D); then an
   "All sources" heading and a two-column table (Section, Source) with one row per source. Calibri 11 pt. Return the path.
   When the file is run directly, save a one-section test report to test.docx and print its path.
```

Run it in your terminal:

```bash
uv run word_report.py
```

**Checkpoint.** It prints `test.docx`. Open the file: a title, a summary, one section with a teal source link, and a sources table. Delete `test.docx`.

## Step 3 · The team: one hub, three spokes

Paste this prompt into Codex:

```text
Create team.py with the OpenAI Agents SDK. Plain code, top to bottom: no classes, no async.
- Two tools with @function_tool: web_search(query) returns web_tools.web_search(query);
  save_word_report(title, summary, sections_json) parses sections_json with json.loads and returns word_report.save_report(...).
- researcher: instructions "Research ONE sub-question. Use web_search at most twice. Reply with 2 or 3 findings. Every finding
  names its source URL, copied exactly from a search result. Never invent a source." Tools: web_search.
- checker: instructions "You check research findings. List any finding that has no source URL, and any sub-question with no
  findings. Reply 'ALL CLEAR' if there is nothing to fix." No tools.
- reporter: instructions "Write the final report from the findings you are given, and nothing else. Summary under 80 words;
  one section per sub-question; each section keeps its source URLs. Then call save_word_report once and reply with the file
  name." Tools: save_word_report.
- coordinator: instructions "You lead a research team. 1. Split the topic into 3 sub-questions that together cover it.
  2. Call the researcher once per sub-question. 3. Send all findings to the checker; if it reports a gap, research that
  sub-question once more. 4. Send the findings to the reporter. 5. Reply with the three sub-questions and the report's file
  name." Tools: researcher, checker and reporter, each with agent.as_tool() and a one-line description.
- Read the topic from sys.argv[1]. Run Runner.run_sync(coordinator, topic, max_turns=20) inside
  with trace("Research team", metadata={"topic": topic[:200]}).
- Print one line per tool call in result.new_items whose type is tool_call_item: "Coordinator ->", raw_item.name and the first
  100 characters of raw_item.arguments. Then print result.final_output.
```

Run it in your terminal:

```bash
uv run team.py "AI agents in Singapore retail banking"
```

**Checkpoint.** Three or more `Coordinator -> researcher` lines with different sub-questions, one `Coordinator -> checker`, one `Coordinator -> reporter`, then the sub-questions and `report.docx`. Open `report.docx`: three sections, sources under each, and the sources table.

## Step 4 · Read the trace

Open https://platform.openai.com/traces (signed in to the same OpenAI account) and click the newest **Research team** trace.

**Checkpoint.** You can expand the coordinator's run and see each researcher run inside it, every `web_search` with its query, the checker's verdict and the reporter's `save_word_report` call. Find one source URL in `report.docx` and trace it back to the search that returned it.

## Step 5 · Break it, then fix it

Paste this prompt into Codex:

```text
Experiment: in team.py change the coordinator's step 1 to "Split the topic into 1 sub-question." Run the team on the same
topic and compare report.docx with the last one. Then change it back. Follow the traceability rules in AGENTS.md.
```

Run it in your terminal:

```bash
uv run team.py "AI agents in Singapore retail banking"
git log --oneline
```

**Checkpoint.** With one sub-question the report has one thin section: every agent did its job and the report still misses most of the topic. The coordinator's plan decides the report's coverage. `git log` shows a commit for the experiment and one for the fix.

## What just happened

- **Hub and spoke:** the coordinator talks to every specialist; the specialists never talk to each other. Each one sees only its own task, so its context stays small and clean.
- **Task decomposition** is where multi-agent systems succeed or fail. Step 5 shows it: a narrow plan gives a narrow report, however good each researcher is.
- **Every finding keeps its source** from the search result to the Word table. The checker is a cheap second pair of eyes before anything is written.
- **Traceability:** the trace shows what the agents did; CHANGELOG.md and git show what Codex changed and why.

## Your turn (practice for PP Task 5)

Vibe-code your own multi-agent system with Codex, for a business or team you know. Change at least two of these: the specialists (for example a competitor analyst, a pricing researcher, a regulation checker), the tools they use, the coordinator's plan, or the format of the output document. Run it, open its output, and take **one screenshot** that shows your team's tool calls in the terminal next to the document it produced. Paste it into PP Task 5 and explain, in two or three sentences, how your coordinator splits the work and how you would check the result before a manager relies on it.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | the live run of the reference solution: pending (not yet recorded) |
| `Lab-05-Instructions.pdf` | this page as a PDF |

**Status, 1 Dec 2026:** the reference solution is written and `word_report.py` was run and checked. The live team run on gpt-6-luna is pending: the test account had reached its daily request limit. The prompts were written from the solution and have not yet been run through Codex.
