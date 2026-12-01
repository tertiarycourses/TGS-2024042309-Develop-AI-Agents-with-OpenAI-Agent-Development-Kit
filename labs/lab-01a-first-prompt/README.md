# Lab 1A: Send your first prompt to gpt-6-luna

> Topic 1 · Create your first agentic loop with the OpenAI SDK · LO1 (K1, A1) · Warm-up lab A of 6 before the main Lab 1G · gpt-6-luna · 7 minutes

**Type a prompt, get an answer back. The smallest program that talks to a large language model.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01a.html

## The idea

A large language model does one thing: it reads text and writes the text most likely to follow. Your program sends a **prompt** in an HTTP POST request and gets a **response** back. Nothing else is happening yet: no memory, no tools, no agent.

Watch it first: open the [simulation for Lab 1A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html?lab=1a) and step through it.

## Before you start

- Open Codex in a new, empty folder called `llm-first-steps`. ChatGPT desktop app: sign in, choose **Codex**, open the folder as a local project and start a **New chat**. VS Code: open the folder, then the Codex extension's chat.
- Have your OpenAI API key ready. You paste it into `.env` yourself, never into the chat. (You get a free Firecrawl key in Lab 1C.)

## Step 1 · Set up the project

Paste this prompt into Codex:

```text
Set up this empty folder as a Python project for a first-steps lab with the OpenAI API.
1. Check that uv is installed (run `uv --version`). If it is missing, install it:
   macOS or Linux: curl -LsSf https://astral.sh/uv/install.sh | sh
   Windows (PowerShell): powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
   If uv is still not found after installing, use its full path (~/.local/bin/uv, or %USERPROFILE%\.local\bin\uv.exe on Windows) for the rest of this chat.
2. Run `uv init --bare`, then `uv add openai openai-agents python-dotenv httpx`.
3. Create .gitignore with: .env, .venv/, __pycache__/
4. Create .env.example with three lines:
   OPENAI_API_KEY=paste-your-key-here
   FIRECRAWL_API_KEY=paste-your-key-here
   WIKIPEDIA_CONTACT=your-email@example.com
   If .env does not exist yet, create it with the same three lines. After that, never open, print or ask me for .env or my keys.
5. Create AGENTS.md with these project rules:
   - Model: gpt-6-luna, read from OPENAI_MODEL with that default.
   - Labs 1A to 1E use the official OpenAI Python SDK and its Responses API: client.responses.create(model=..., input=...). Read the text with response.output_text.
   - From Lab 1F on, build agents with the OpenAI Agents SDK: an Agent(...) written one argument per line, run with Runner.run_sync; tools are plain functions decorated with @function_tool.
   - gpt-6-luna is a reasoning model: never pass temperature or top_p to it.
   - Load .env with python-dotenv. Run Python with `uv run`.
   - Keep every script short and plain: no try/except, no classes, no helper wrappers, no argparse, no async. A one-line docstring says how to run it.
   - Never open, print or ask for .env or the API key.

6. Make VS Code run every terminal in this project's .venv.
   Create .vscode/settings.json with "python.defaultInterpreterPath" set to the .venv Python (.venv/bin/python on macOS or Linux, .venv\Scripts\python.exe on Windows), "python.terminal.activateEnvironment": true and "python.terminal.activateEnvInCurrentTerminal": true.
   Create .vscode/extensions.json recommending "ms-python.python".
   Create .vscode/tasks.json with one shell task labelled "Lab terminal (.venv)" that runs when the folder opens ("runOptions": {"runOn": "folderOpen"}, "presentation": {"panel": "dedicated", "focus": true}). Its command is `source .venv/bin/activate && exec "$SHELL" -i` on macOS or Linux, and `powershell -NoExit -ExecutionPolicy Bypass -File .venv\Scripts\Activate.ps1` on Windows (write each backslash as \\ inside the JSON).

Then show me the file tree. Tell me to reopen this folder in VS Code (File > Open Recent), click Allow if VS Code asks about automatic tasks, and install the recommended Python extension if VS Code offers it.
Then tell me to open .env in the editor and paste my OpenAI API key. The Firecrawl key comes later: Lab 1C shows how to get a free one.
```

**Checkpoint.** You see `pyproject.toml`, `uv.lock`, `.gitignore`, `.env.example` and `AGENTS.md`. The `.venv/` and `.vscode/` folders are there too. Reopen the folder in VS Code and click **Allow** for the automatic task: the **Lab terminal (.venv)** opens with `.venv` active. Check it with `which python` (Windows: `where python`): the path ends inside `.venv`. Now open `.env` in your editor and paste your OpenAI API key after `OPENAI_API_KEY=`. Leave `FIRECRAWL_API_KEY` for now: Lab 1C shows you how to get a free key. Never paste a key into the AI chat.

## Step 2 · Write hello.py

Paste this prompt into Codex:

```text
Create hello.py. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. It loads .env and creates client = OpenAI(). It asks the user for a prompt with prompt = input("You: "), sends it to the model with one call, response = client.responses.create(model="gpt-6-luna", input=prompt), prints "AI:" and response.output_text, then prints response.usage.input_tokens and response.usage.output_tokens on one line.
```

Run it in your terminal:

```bash
uv run hello.py
```

**Checkpoint.** `You:` appears and waits. Type `In one sentence, what is an AI agent?` and press Enter. You get `AI:` and one sentence, then a line such as `16 tokens in, 27 tokens out`. About 12 lines of code.

## Step 3 · Ask a follow-up

Run it in your terminal:

```bash
uv run hello.py
```

**Checkpoint.** Type `Shorter, please.` and press Enter. The model does not know what to shorten: this run sent only those two words, and the model keeps nothing from the run before. Every call starts from nothing. Lab 1B fixes that with a list.

## Step 4 · Send the same request with curl

Run it in your terminal:

```bash
set -a; source .env; set +a
curl https://api.openai.com/v1/responses \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "gpt-6-luna", "input": "In one sentence, what is an AI agent?"}'
```

**Checkpoint.** A JSON document comes back. Find `"output"`: a list of items, with your answer in a `message` item. Find `"usage"`: the tokens you are billed for. On Windows PowerShell, skip this step and watch it in the simulation.

## What just happened

- **POST** means your program sends data to the server and waits for a reply.
- **Authorization: Bearer** carries your API key. That is why the key stays in `.env` and never in a chat.
- The **body** is JSON: `model` names the model, `input` is your prompt.
- `hello.py` is the same request. The OpenAI SDK writes the HTTP for you.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | a live run on gpt-6-luna |
| `Lab-01a-Instructions.pdf` | this page as a PDF |

**Tested on 1 Dec 2026**: the reference solution (in `scripts/`) was run live on gpt-6-luna and the output saved in `sample-output.txt`. The prompts were written from that solution; Codex's code will differ in detail.
