# Lab 4A: Plug a third-party MCP server into the model

> Topic 4 · Reuse tools with MCP · LO4 (K4, A5) · Small lab 1 of 3 before the main Lab 4D · gpt-6-luna · 8 minutes

**Someone else wrote the tools. You add one entry to tools=[...] and the model can use them.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04a.html

## The idea

**MCP** (Model Context Protocol) is a standard way for an AI app to use tools that live somewhere else. An **MCP server** offers tools; an **MCP client** connects to it and lists them; the **host** is the app that holds the model. The Agents SDK's `HostedMCPTool` hands a remote MCP server to OpenAI: you give it the server's URL, OpenAI acts as the client, and your agent's model can call the server's tools. DeepWiki is a public MCP server that answers questions about GitHub repositories.

## Before you start

- Open Codex in a new, empty folder called `mcp-first-steps`. ChatGPT desktop app: sign in, choose **Codex**, open the folder as a local project and start a **New chat**. VS Code: open the folder, then the Codex extension's chat.
- Have your API keys ready. You paste them into `.env` yourself, never into the chat.

## Step 1 · Set up the project

Paste this prompt into Codex:

```text
Set up this empty folder as a Python project for a first-steps lab on MCP (Model Context Protocol).
1. Check that uv is installed (run `uv --version`). If it is missing, install it:
   macOS or Linux: curl -LsSf https://astral.sh/uv/install.sh | sh
   Windows (PowerShell): powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
   If uv is still not found after installing, use its full path (~/.local/bin/uv, or %USERPROFILE%\.local\bin\uv.exe on Windows) for the rest of this chat.
2. Run `uv init --bare`, then `uv add openai openai-agents python-dotenv httpx mcp`.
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

## Step 2 · Write third_party_mcp.py

Paste this prompt into Codex:

```text
Create third_party_mcp.py with the OpenAI Agents SDK. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse. Load .env. From agents import Agent, HostedMCPTool and Runner. Define deepwiki = HostedMCPTool(tool_config={"type": "mcp", "server_label": "deepwiki", "server_url": "https://mcp.deepwiki.com/mcp", "require_approval": "never"}). Create the agent over several lines, one argument per line: agent = Agent(name="Repo expert", model="gpt-6-luna", tools=[deepwiki]). Run result = Runner.run_sync(agent, sys.argv[1]). Loop over result.new_items: for an item whose type is mcp_list_tools_item print the names of item.raw_item.tools; for an item whose type is tool_call_item and whose raw_item.type is mcp_call print "tool:", item.raw_item.name and item.raw_item.arguments. Then print result.final_output.
```

Run it in your terminal:

```bash
uv run third_party_mcp.py "Use DeepWiki: which transports does the modelcontextprotocol/python-sdk repository support? One sentence."
```

**Checkpoint.** A line listing the tools DeepWiki offers, one or more `tool:` lines, then a one-sentence answer. You wrote no tool code at all.

## What just happened

- You did not write, install or run the tools. The server's owner did. That is the point of MCP: write a tool once, use it from any MCP client.
- The model saw the tools the server listed (`mcp_list_tools`), chose one and called it (`mcp_call`). Same idea as Lab 1C, a different place for the tool to live.
- `require_approval: "never"` lets every call through. For a server that can change data, ask for approval or restrict `allowed_tools`.
- Only connect servers you trust: a server's tool descriptions and results go straight to your model.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | runs of the reference solution (model runs marked pending until recorded) |
| `Lab-04a-Instructions.pdf` | this page as a PDF |

**Reference solution written and checked on 1 Dec 2026.** The prompts were written from it; Codex's code will differ in detail. Model runs not yet recorded are marked pending in `sample-output.txt`.
