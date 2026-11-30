# Lab 4C: Give the MCP server to an agent

> Topic 4 · MCP · LO4 (K4, A5) · Small lab 3 of 3 before the main Lab 4D · gpt-6-luna · 8 minutes

**The agent from Lab 1E, but its tools now come from your MCP server. Same answer, and the tools can be shared with any other app.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04c.html

## The idea

Hand the server to the OpenAI Agents SDK with `mcp_servers=[...]`. The SDK starts the server, lists its tools, shows them to the model and runs the loop, exactly as `Runner.run` did in Lab 1E. The difference is where the tools live: in a server any MCP host can use.

## Before you start

- Keep working in the `mcp-first-steps` folder from the previous lab, in the same Codex chat (desktop app or VS Code).
- Behind? Copy the files from the previous lab's `solution/` folder.

## Step 1 · Write agent_mcp.py

Paste this prompt into Codex:

```text
Create agent_mcp.py with the OpenAI Agents SDK. Keep it to one async main function. from agents import Agent, Runner and from agents.mcp import MCPServerStdio. Load .env. In main: async with MCPServerStdio(params={"command": "uv", "args": ["run", "mcp_server.py"]}) as server: create agent = Agent(name="Researcher", model="gpt-6-luna", instructions="Answer the question. Use your tools when you need facts. Name the source you used.", mcp_servers=[server]); result = await Runner.run(agent, sys.argv[1]); print result.final_output. End with asyncio.run(main()).
```

Run it in your terminal:

```bash
uv run agent_mcp.py "Look up the Merlion on Wikipedia, then search the web for where the original statue stands today. Two sentences."
```

**Checkpoint.** Two sentences that name Wikipedia and a web source, like Lab 1E's answer. This time the tools came over MCP.

## What just happened

- Compare with Lab 1E's agent_sdk.py: the `@function_tool` wrappers are gone. `mcp_servers=[server]` replaced them.
- The same mcp_server.py now works in any MCP host, including Codex: add it under MCP servers in Codex's settings and Codex can call your tools too.
- Lab 4D does this for CasaLuma's four support tools, with the $500 refund rule enforced inside the server.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `prompts.html` | the prompts with Copy buttons |
| `solution/` | the finished code after this lab: `third_party_mcp.py`, `web_tools.py`, `mcp_server.py`, `mcp_client.py`, `agent_mcp.py` |
| `sample-output.txt` | a live run of the solution |
| `Lab-04c-Instructions.pdf` | this page as a PDF |

**Reference solution written and checked on 1 Dec 2026.** The prompts were written from it; Codex's code will differ in detail. `sample-output.txt` says whether the live run on gpt-6-luna has been recorded.
