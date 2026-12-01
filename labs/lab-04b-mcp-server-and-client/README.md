# Lab 4B: Turn your two tools into an MCP server, and talk to it

> Topic 4 · MCP · LO4 (K4, A5) · Small lab 2 of 3 before the main Lab 4D · gpt-6-luna · 10 minutes

**Topic 1's web search and Wikipedia tools, served over MCP. A ten-line client lists them and calls one, with no model at all.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04b.html

## The idea

Now you are the server's owner. An MCP server is a small program that lists its tools and runs them on request. Here it talks over **stdio**: the client starts the server as a child process and they exchange messages through its standard input and output. The other transport, **HTTP** (Streamable HTTP, which replaced SSE), serves many clients over a network, as DeepWiki does in Lab 4A.

## Before you start

- Keep working in the `mcp-first-steps` folder from the previous lab, in the same Codex chat (desktop app or VS Code).
- Behind? Copy the previous lab's finished code from its `scripts/` folder.

## Step 1 · Bring back the two tools

Paste this prompt into Codex:

```text
Create web_tools.py with two plain functions. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse. Load .env with python-dotenv at the top. web_search(query: str) -> str sends httpx.post("https://api.firecrawl.dev/v2/search", headers={"Authorization": "Bearer " + os.environ["FIRECRAWL_API_KEY"]}, json={"query": query, "limit": 3}, timeout=30) and returns json.dumps of the title, url and description of each result in response.json()["data"]["web"]. wikipedia_summary(topic: str) -> str sends httpx.get to https://en.wikipedia.org/api/rest_v1/page/summary/ plus the topic with spaces replaced by underscores, with follow_redirects=True, timeout=30 and the header User-Agent set to "CourseLab/1.0 (" + os.environ["WIKIPEDIA_CONTACT"] + ")", and returns json.dumps of the page's title and extract. (These are the two tools from Labs 1C and 1D.)
```

**Checkpoint.** `web_tools.py` holds `web_search` and `wikipedia_summary`: the same two functions as Topic 1's `tools.py`, in a file of their own for this project.

## Step 2 · Write mcp_server.py

Paste this prompt into Codex:

```text
Create mcp_server.py with the MCP Python SDK v2. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse. from mcp.server.mcpserver import MCPServer, and import web_tools. server = MCPServer("web-tools"). Two functions decorated with @server.tool(): web_search(query: str) -> str and wikipedia_summary(topic: str) -> str, each with a one-line docstring that repeats the tool's description and a body that returns the matching web_tools function. End with server.run(), commented "stdio: wait for a client on stdin and stdout".
```

**Checkpoint.** About 20 lines. Running it on its own does nothing visible: it waits for a client.

## Step 3 · Write mcp_client.py

Paste this prompt into Codex:

```text
Create mcp_client.py. MCP clients need async, so keep it to one async main function and nothing else. from mcp import ClientSession, StdioServerParameters and from mcp.client.stdio import stdio_client. SERVER = StdioServerParameters(command="uv", args=["run", "mcp_server.py"]). In main: async with stdio_client(SERVER) as (read, write), then async with ClientSession(read, write) as session; await session.initialize(); list the tools with await session.list_tools() and print each tool's name and description; then call await session.call_tool("wikipedia_summary", {"topic": "Merlion"}) and print the first 200 characters of result.content[0].text. End with asyncio.run(main()).
```

Run it in your terminal:

```bash
uv run mcp_client.py
```

**Checkpoint.** Two `tool:` lines (web_search, wikipedia_summary), then the Merlion summary. No model was involved: MCP is just a protocol between programs.

## What just happened

- **Server**: offers tools. **Client**: connects, lists them, calls them. **Host**: the app with the model, which uses a client. In this lab your script is the client and there is no host yet.
- **stdio**: the client starts the server on the same machine. Simple and private. **HTTP**: the server runs elsewhere and many clients connect to it.
- `async with` reads as: start it, use it, close it when the block ends.
- Lab 4C gives this server to a model.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | runs of the reference solution (model runs marked pending until recorded) |
| `Lab-04b-Instructions.pdf` | this page as a PDF |

**Reference solution written and checked on 1 Dec 2026.** The prompts were written from it; Codex's code will differ in detail. Model runs not yet recorded are marked pending in `sample-output.txt`.
