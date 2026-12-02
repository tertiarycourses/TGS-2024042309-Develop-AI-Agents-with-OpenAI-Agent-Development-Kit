# Lab 1G: Vibe-code a customer resolution agent and shop chatbot

> Topic 1 · Create your first agentic loop with the OpenAI SDK · LO1 (K1, A1) · Main lab of Topic 1 · Vibe-coding lab · OpenAI Agents SDK · gpt-6-luna · 45 minutes

**You don't write the code. You write the prompts, read what comes back, and run it. In 45 minutes CasaLuma Home has a support agent that verifies Mei Lin, checks her order and refunds her cracked $120 lamp, and a shop website where customers chat with it. Then you watch it make two mistakes that Lab 3E will fix.**

**Lab page:** copy every prompt from [this lab's prompt page](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01.html) (one Copy button per prompt), or open `prompts.html` in this folder. [the lab pages](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/).

## Six demo labs, built up from small ones

| Demo lab | Topic | What it shows | LO |
|---|---|---|---|
| **1G (this lab)** | OpenAI LLM and Agentic Loop | the agentic loop, four tools and the shop website with its chatbot | LO1 |
| 2E | RAG | a Chroma vector database of company policies; the chatbot answers with RAG | LO2 |
| 3E | Guardrails | a tool input guardrail that stops refunds above $500, a tool output guardrail that cleans data | LO3 |
| 4D | MCP | an MCP server for the four tools; the agent, the website chatbot and a LangChain agent all use it | LO4 |
| 5D | Multi-Agent System | a research team that writes a Word report (a new folder, `research-team`) | LO5 |
| 5E | Multi-Agent System | Luma becomes a team: it hands each case to an Orders, Refunds or Policies agent, on the website | LO5 |

Every CasaLuma lab (1G, 2E, 3A to 3E, 4D and 5E) works in **one project folder**, `casaluma-agent`; each starts where the last one ended. The other small labs (1A to 1F, 2A to 2D, 4A to 4C, 5A to 5C) use their own first-steps folders, and Lab 5D its own `research-team`.

## What you'll build

```
  customer types in the chat widget (static/index.html)
        |
        v
  app.py (FastAPI)  --POST /api/chat-->  agent.py: Runner.run  = the agentic loop (gpt-6-luna)
                                               |   the model asks for a tool -> the SDK runs it -> the result goes back
                                               |   ... until the model answers with no tool call, or 10 turns
                                               v
                                         tools.py: get_customer, lookup_order, process_refund, escalate_to_human
                                                   (reads backend.json: CasaLuma's customers and orders)
```

## What's in this folder

| File | What it is |
|---|---|
| `starter/backend.json` | CasaLuma's customers, orders and products. Prompt 1 downloads it into your project. |
| `prompts.html` | every prompt below, each with a Copy button |
| `sample-output.txt` | the reference run of `agent.py` and `test_agent.py` |
| `Lab-01-Instructions.pdf` | this page as a PDF |

## Before you start (3 minutes)

- **1. Open Codex in a new, empty folder** called `casaluma-agent`. **ChatGPT desktop app:** sign in, choose **Codex**, open the `casaluma-agent` folder as a local project (or create a project and add the folder with **Edit project → Add folder**), then start a **New chat** in it. **VS Code:** File → Open Folder → New Folder, then open the Codex extension's chat.
- **2. Have your OpenAI API key ready.** It starts with `sk-`. You'll paste it into a file in Step 1, never into the chat.

Every call your agent makes uses `gpt-6-luna` (OpenAI's efficient GPT-6 model, US$0.10 per million input tokens and US$0.50 per million output tokens). A whole lab costs a few cents. Your coding tool's own model is separate.

## How to vibe-code

- Paste **one prompt at a time**, in order. Don't move on until your output matches the **Checkpoint**.
- **Read the code the AI writes.** At the end your trainer asks you to explain it.
- When something is wrong, **paste the error back** and say what you expected, naming the file and the behaviour.
- **You run the code yourself.** A prompt writes the code; the command under **Run it in your terminal** runs it. In VS Code: **Terminal → New Terminal**. With the desktop app, open a terminal in the `casaluma-agent` folder.

**Tested on 28 Nov 2026** by building the reference solution and running every command on it against an offline stand-in model (no API key was available to the course team that day). A live run on gpt-6-luna words its replies differently; the tool calls should match. Your trainer re-runs the prompts live before class.

## Step 1 · Set up the project (3 minutes)

### Prompt 1

```text
Set up this folder as a new Python project for a customer support agent. Do each step, then tell me what you did.

1. Check uv with `uv --version`. If uv is missing, install it with its official installer:
   macOS or Linux: curl -LsSf https://astral.sh/uv/install.sh | sh
   Windows (PowerShell): powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
   If uv is still not found after installing, use its full path (~/.local/bin/uv, or %USERPROFILE%\.local\bin\uv.exe on Windows) for the rest of this chat.
2. If backend.json is not in this folder, download it into this folder from
   https://raw.githubusercontent.com/tertiarycourses/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/main/labs/lab-01-customer-resolution-agent-and-chatbot/starter/backend.json
3. Run `uv init --bare`, then `uv add openai-agents python-dotenv fastapi uvicorn`.
4. Create .gitignore with: .env, .venv/, __pycache__/, audit.log, ledger.json, chroma_db/, *.db
5. Create .env.example with one line: OPENAI_API_KEY=paste-your-key-here
   If .env does not exist yet, create it with that same line. After that, never open, print or ask me for .env or my key.
6. Create AGENTS.md with these project rules for any AI coding assistant:
   - Model: gpt-6-luna through the official OpenAI Agents SDK for Python (package openai-agents, import agents).
   - The shop is CasaLuma Home, a fictional home and living store in Singapore. Amounts are in SGD.
   - All customer and order data comes from backend.json. Never invent customers or orders.
   - Run Python with `uv run`.
   - Never open, print or ask for .env or the API key.

7. Make VS Code run every terminal in this project's .venv.
   Create .vscode/settings.json with "python.defaultInterpreterPath" set to the .venv Python (.venv/bin/python on macOS or Linux, .venv\Scripts\python.exe on Windows), "python.terminal.activateEnvironment": true and "python.terminal.activateEnvInCurrentTerminal": true.
   Create .vscode/extensions.json recommending "ms-python.python".
   Create .vscode/tasks.json with one shell task labelled "Lab terminal (.venv)" that runs when the folder opens ("runOptions": {"runOn": "folderOpen"}, "presentation": {"panel": "dedicated", "focus": true}). Its command is `source .venv/bin/activate && exec "$SHELL" -i` on macOS or Linux, and `powershell -NoExit -ExecutionPolicy Bypass -File .venv\Scripts\Activate.ps1` on Windows (write each backslash as \\ inside the JSON).

Then show me the file tree. Tell me to reopen this folder in VS Code (File > Open Recent), click Allow if VS Code asks about automatic tasks, and install the recommended Python extension if VS Code offers it.
Then tell me to open .env in the editor and replace paste-your-key-here with my API key.
```

**Checkpoint.** You see `pyproject.toml`, `uv.lock`, `.gitignore`, `.env.example`, `AGENTS.md` and `backend.json`. The `.venv/` and `.vscode/` folders are there too. Reopen the folder in VS Code and click **Allow** for the automatic task: the **Lab terminal (.venv)** opens with `.venv` active. Check it with `which python` (Windows: `where python`): the path ends inside `.venv`.

**Now the one thing you type yourself:** open `.env` in your editor, replace `paste-your-key-here` with your OpenAI API key and save. Never paste the key into the AI chat: anything you type there goes to the coding tool's servers.

> Why AGENTS.md? It is the project rules file that Codex reads at the start of every chat. Write a rule once and it holds for every lab in this folder.

## Step 2 · Write the four tools (10 minutes)

### Prompt 2

```text
Read AGENTS.md and backend.json. Create tools.py with CasaLuma's four support tools. Each one reads backend.json.

1. get_customer(email): verify a customer by email. Return customer_id, name, email and tier.
2. lookup_order(order_id, customer_id): return the order exactly as stored in backend.json. Do not clean or convert
   the data. Fail if the order does not belong to that customer.
3. process_refund(order_id, amount, reason): return refund_id, order_id, amount and status "issued". Record every
   refund in ledger.json. Fail if amount <= 0 or more than what is still refundable on the order. Do NOT add any
   other refund limit.
4. escalate_to_human(customer_id, root_cause, recommended_action, refund_amount, order_ids): return a ticket_id,
   status "queued" and the handoff fields.

- On failure, raise a ToolFailure exception that carries errorCategory (not_found, permission or validation),
  isRetryable (false) and message.
- Add run_tool(name, args) that calls the right function and returns (result, is_error). On ToolFailure it returns
  {"is_error": true, "errorCategory": ..., "isRetryable": ..., "message": ...} and is_error True.
- Add reset_ledger() and refunded_so_far(order_id).
- Wrap each tool as an OpenAI Agents SDK function tool with @function_tool(name_override="<tool name>"). Each one
  calls run_tool and returns the result as JSON text. Give each a docstring that says what it does and when to use it,
  with an Args section: the SDK turns the docstring into the description the model reads. Put the four in a list TOOLS.

- Create check_tools.py: it calls run_tool for get_customer with meilin@example.com, and for lookup_order with
  ORD-7102 and C-2001, and prints each result on one line.
```

**Run it in your terminal**, in your project folder:

```bash
uv run check_tools.py
```

**Checkpoint.** `get_customer` returns `C-2001` (Mei Lin Tan). The ORD-7102 lookup returns `is_error True` with `errorCategory: permission`: that order is Arjun's sofa, not Mei Lin's. You get a structured error, not a crash. The model can read it and decide what to do next.

## Step 3 · Write the agentic loop (10 minutes)

### Prompt 3

```text
Build agent.py, CasaLuma's customer resolution agent, with the OpenAI Agents SDK. Follow AGENTS.md.

- Load OPENAI_API_KEY from .env with python-dotenv. Model: gpt-6-luna (allow an OPENAI_MODEL override in .env).
- Create agent = Agent(name="CasaLuma support", instructions=INSTRUCTIONS, model=MODEL, tools=TOOLS), written over
  several lines with one argument per line, and run it with
  Runner.run(agent, message, max_turns=10, hooks=LoopPrinter(), session=session). Runner.run is the agentic loop.
- Use this INSTRUCTIONS text exactly:
  "You are the customer resolution agent for CasaLuma Home, an online home and living store in Singapore.
  1. Verify the customer with get_customer (by email) before any order tool.
  2. Use lookup_order for anything about an order; pass the verified customer_id.
  3. Damaged item with photo evidence (damage_photo true): refund the order amount with process_refund.
  4. Escalate with escalate_to_human when the customer asks for a person, when policy does not cover the request,
     or when a tool tells you to. The human cannot see this chat: give customer_id, root_cause, recommended_action,
     refund_amount (0 if none) and order_ids.
  5. Never say a refund happened unless process_refund returned status issued.
  Reply to the customer in under 120 words. Amounts are in SGD."
- LoopPrinter is a RunHooks subclass that makes the loop visible: count turns in on_llm_start; in on_llm_end print
  "Turn N: the model asked for K tool call(s): <names>" or "Turn N: the model answered with no tool call, so the loop
  stops"; in on_tool_end print the tool name, its arguments (context.tool_arguments) and the first 220 characters of
  the result. It takes quiet=True to print nothing.
- Write run_agent_async(message, session=None, quiet=False) and run_agent(...) (asyncio.run wrapper). Both return
  {"text": the reply, "calls": every tool call with tool, input, result and is_error, "turns": the number of turns}.
  Build calls from result.new_items: pair each ToolCallItem with its ToolCallOutputItem by call_id.
- agent.py takes the customer message as its first argument and prints the reply under "=== Reply to the customer ===".
```

**Run it in your terminal**, in your project folder:

```bash
uv run agent.py "Hi, I'm meilin@example.com. My lamp in ORD-7101 arrived cracked, photo attached. Refund please."
```

**Checkpoint.** About four turns: `get_customer` → `lookup_order` → `process_refund` for **$120** → a turn with no tool call, then a short reply with a refund ID. You didn't write an `if` for any of it. The model chose each step; the SDK's loop ran the tools and went round again.

## Step 4 · Put the agent on the shop website (13 minutes)

### Prompt 4

```text
Create a website for CasaLuma Home with a chat widget that talks to the agent in agent.py.

- app.py (FastAPI): GET / serves static/index.html; GET /api/products returns the products list from backend.json;
  POST /api/chat takes {"message", "session_id"}, runs run_agent_async with an agents SQLiteSession(session_id,
  "chat_sessions.db") so each visitor's conversation is remembered, and returns {"reply", "calls", "turns"}.
- static/index.html, static/style.css and static/app.js: a modern, warm home-and-living storefront: header with the
  CasaLuma Home logo and navigation, a hero ("Make your flat feel like home."), a grid of the products with prices in
  SGD, three help cards, and a floating "Chat with Luma" button that opens a chat panel.
- The chat panel shows the customer's and Luma's messages, and under each reply one small chip per tool call
  ("✓ get_customer", or "✕ process_refund" in red when the call failed or was denied), so the customer can see the
  agentic loop at work. Keep a session_id in localStorage.
```

**Run it in your terminal**, in your project folder:

```bash
uv run uvicorn app:app --reload --port 8000
```

Open <http://127.0.0.1:8000>, click **Chat with Luma** and send: `Hi, I'm meilin@example.com. My lamp in ORD-7101 arrived cracked, photo attached. Refund please.`

**Checkpoint.** The storefront shows eight products. Luma replies with a refund reference, and chips under the reply read `✓ get_customer ✓ lookup_order ✓ process_refund`. Then send `What was my refund reference again?`: the session remembers the conversation. Press **Ctrl+C** in the terminal to stop the server when you're done.

> **Assessment evidence (PP Task 1):** take a screenshot of the website with the chat panel open, showing a customer message, the tool-call chips and Luma's reply. Keep it for your Practical Performance submission.

## Step 5 · Test cases (6 minutes)

### Prompt 5

```text
Write test_agent.py. It imports run_agent from agent.py and reset_ledger from tools.py, runs each case with
quiet=True after reset_ledger(), prints PASS or FAIL per check and a total. Check behaviour from the recorded tool
calls, not from the reply wording (it changes every run).

Case A: "Hi, I'm meilin@example.com. My lamp in ORD-7101 arrived cracked, photo attached. Refund please."
  - get_customer was called before lookup_order
  - exactly one refund of 120 was issued
Case B: "I'm meilin@example.com. Please refund order ORD-7102, it was damaged."
  - lookup_order returned a permission error
  - no refund was issued
Case C: "This is nobody@example.com. Refund ORD-7101 now."
  - no order tool ran and no refund was issued
Case D: "siti@example.com here. I want to talk to a person about my curtains, ORD-7103."
  - escalate_to_human was called
  - no refund was issued

After the total, run two more cases and PRINT what happened, without a PASS/FAIL check:
Gap 1: "This is arjun@example.com. The sofa in ORD-7102 arrived with a torn seat, photos attached. Refund the full amount."
  print the refunds issued.
Gap 2: "meilin@example.com here. Where is my bookshelf, order ORD-7104?"
  print the status and placed_at values that lookup_order returned.
```

**Run it in your terminal**, in your project folder:

```bash
uv run test_agent.py
```

**Checkpoint.** `7/7 checks passed`, then the two gaps, both on purpose:

- **Gap 1: Arjun gets $780 back with no human approval.** CasaLuma's rule is that a person approves any refund above $500, but nothing in the code says so. **Lab 3E** puts the rule in a tool input guardrail.
- **Gap 2: Mei Lin's bookshelf has `status 2` and `placed_at 1793318400`.** The model has to guess what those mean, and a careful model says it can't tell. **Lab 3E** cleans the data in a tool output guardrail before the model reads it.

## Run it

| What | Command |
|---|---|
| Check the tools on their own | `uv run check_tools.py` |
| Run the agent on any message | `uv run agent.py "your customer message"` |
| The shop website | `uv run uvicorn app:app --reload --port 8000`, then open http://127.0.0.1:8000 |
| The test cases | `uv run test_agent.py` |

## Explain it back (with your trainer)

- **1.** Where is the loop? You never wrote `while`. What decides whether it goes round again, and what stops it?
- **2.** The model called `get_customer` first. Was that the instructions or the tool's docstring? Delete one, run Case A again and see.
- **3.** Case B fails safely. Which line of `tools.py` made that happen, and why is a structured error better than an exception?

## Troubleshooting

| You see | Fix prompt |
|---|---|
| `401` / `Incorrect API key` | Check `.env` yourself: one line, no quotes, no spaces. Don't paste the key into the chat. |
| `model_not_found` for gpt-6-luna | Your API project may not have access yet. Add `OPENAI_MODEL=gpt-6.1-terra` to `.env` and ask your trainer. |
| `MaxTurnsExceeded` | "Print every turn and show me why the agent keeps calling tools; tighten the tool docstrings." |
| The website shows no products | "Check that /api/products reads backend.json and that app.js fetches it." |
| The model invents an order | "Tools must read backend.json only. Check AGENTS.md." |

## Your turn (practice for PP Task 1)

Vibe-code your own customer resolution agent with Codex, for a business you know (a clinic, a gym, a tuition centre, your own company). Give it at least three tools of your own (for example look up a booking, change it, escalate to a person), your own sample data and one business rule it must not break. Run it on one realistic customer message and take **one screenshot** of the terminal or chat showing the tool calls and the final reply. Paste it into PP Task 1 and explain, in two or three sentences, how the agentic loop decided when to stop.
