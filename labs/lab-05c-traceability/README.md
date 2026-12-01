# Lab 5C: Traceability: see every step the agents and Codex took

> Topic 5 · Multi-Agent System · LO5 (K6, A6) · Small lab 3 of 3 before the main Lab 5D · gpt-6-luna · 10 minutes

**Who called what, with which input, and what came back. A trace for the agents, a session record and a change log for Codex.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05c.html

## The idea

**Traceability** means you can show, after the fact, every step that led to a result: which agent ran, which tool it called with which input, what came back. For your agents, the OpenAI Agents SDK records a **trace** of each run and shows it at platform.openai.com/traces. For the code Codex writes for you, Codex keeps each **session** (your prompts, its tool calls and their output), and a rule in AGENTS.md can make it keep a change log and commit after every step.

## Before you start

- Keep working in the `agents-first-steps` folder from the previous lab, in the same Codex chat (desktop app or VS Code).
- Behind? Copy the previous lab's finished code from its `scripts/` folder.

## Step 1 · Trace the research team

Paste this prompt into Codex:

```text
Copy team.py to trace_team.py and add tracing: import trace from agents and run the team inside with trace("Research team"): ... . After the report, print "Open https://platform.openai.com/traces to see every agent, tool call and result in this run." Change nothing else.
```

Run it in your terminal:

```bash
uv run trace_team.py "How are Singapore SMEs using AI agents in customer service?"
```

**Checkpoint.** The same report. Now open platform.openai.com/traces (signed in to the same OpenAI account), click **Research team**, and expand it: the coordinator, each researcher run, each web_search with its query, the writer.

## Step 2 · Make Codex keep a change log

Paste this prompt into Codex:

```text
Add these rules to AGENTS.md, under a heading Traceability:
- After every change, append one line to CHANGELOG.md: the date and time, what I asked for in one sentence, the files you changed, and the command you ran to test it with its result.
- Then make one git commit for that change, with a message that says what changed and why. Run `git init` first if this folder is not a git repository yet.
Then make one small change and follow the new rules: team.py prints, on its last line, how many source URLs the report lists.
```

Run it in your terminal:

```bash
git log --oneline
cat CHANGELOG.md
```

**Checkpoint.** One commit and one CHANGELOG.md line for the change, each saying what changed, which file, and how it was tested.

## Step 3 · Find the Codex session record

Run it in your terminal:

```bash
ls ~/.codex/sessions/$(date +%Y/%m/%d)/
```

**Checkpoint.** One `rollout-….jsonl` file per Codex session on this computer (older ones may end in `.jsonl.zst`, compressed). Each line records a prompt, a model message, a tool call or a tool result. In the ChatGPT desktop app or VS Code, your past Codex chats are listed in the sidebar; reopen one to see what Codex did.

## What just happened

- Traces answer "what did the agents do?" CHANGELOG.md and git answer "what did Codex change, and why?" The session record answers "what exactly did I ask, and what did Codex run?"
- Traces are uploaded to your OpenAI account. If a run handles personal data, set the trace to exclude it or switch tracing off for that run.
- Traceability is one leg of AI governance; the other two in this topic are guardrails (Topic 3's hooks) and human approval for risky actions.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | runs of the reference solution (model runs marked pending until recorded) |
| `Lab-05c-Instructions.pdf` | this page as a PDF |

**Reference solution written and checked on 1 Dec 2026.** The prompts were written from it; Codex's code will differ in detail. Model runs not yet recorded are marked pending in `sample-output.txt`.
