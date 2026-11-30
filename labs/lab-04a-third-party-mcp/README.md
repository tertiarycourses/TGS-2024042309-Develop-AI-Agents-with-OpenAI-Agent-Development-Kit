# Lab 4A: Plug a third-party MCP server into the model

> Topic 4 · MCP · LO4 (K4, A5) · Small lab 1 of 3 before the main Lab 4D · gpt-6-luna · 8 minutes

**Someone else wrote the tools. You add one entry to tools=[...] and the model can use them.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04a.html

## The idea

**MCP** (Model Context Protocol) is a standard way for an AI app to use tools that live somewhere else. An **MCP server** offers tools; an **MCP client** connects to it and lists them; the **host** is the app that holds the model. The Responses API can act as the client for a remote MCP server: you give it the server's URL and the model can call its tools. DeepWiki is a public MCP server that answers questions about GitHub repositories.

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
2. Run `uv init --bare`, then `uv add openai openai-agents python-dotenv httpx mcp`.
3. Create .gitignore with: .env, .venv/, __pycache__/
4. Create .env.example with these lines:
   OPENAI_API_KEY=paste-your-key-here
   FIRECRAWL_API_KEY=paste-your-key-here
   WIKIPEDIA_CONTACT=your-email@example.com
   If .env does not exist yet, create it with the same lines. After that, never open, print or ask me for .env or my keys.
5. Create AGENTS.md with these project rules:
   - Model: gpt-6-luna. Never pass temperature or top_p.
   - Load .env with python-dotenv. Run Python with `uv run`.
   - Keep every script short and plain: no try/except, no classes, no helper functions, no argparse.
   - Never open, print or ask for .env or the API keys.

Then show me the file tree, and tell me to open .env in the editor and paste my keys.
```

**Checkpoint.** You see `pyproject.toml`, `uv.lock`, `.gitignore`, `.env.example` and `AGENTS.md`. Open `.env` in the editor and paste your keys.

## Step 2 · Write third_party_mcp.py

Paste this prompt into Codex:

```text
Create third_party_mcp.py. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse. Load .env and create client = OpenAI(). Define DEEPWIKI = {"type": "mcp", "server_label": "deepwiki", "server_url": "https://mcp.deepwiki.com/mcp", "require_approval": "never"}. Call client.responses.create(model="gpt-6-luna", tools=[DEEPWIKI], input=sys.argv[1]). Loop over response.output: for an item of type mcp_list_tools print the names of its tools; for an item of type mcp_call print "tool:", its name and its arguments. Then print response.output_text.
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
| `prompts.html` | the prompts with Copy buttons |
| `solution/` | the finished code after this lab: `third_party_mcp.py` |
| `sample-output.txt` | a live run of the solution |
| `Lab-04a-Instructions.pdf` | this page as a PDF |

**Reference solution written and checked on 1 Dec 2026.** The prompts were written from it; Codex's code will differ in detail. `sample-output.txt` says whether the live run on gpt-6-luna has been recorded.
