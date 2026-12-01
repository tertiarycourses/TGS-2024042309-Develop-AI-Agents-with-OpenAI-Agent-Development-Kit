# Lab 5B: A research team: decompose, delegate, combine

> Topic 5 · Build a multi-agent system · LO5 (K6, A6) · Small lab 2 of 3 before the main Lab 5D · gpt-6-luna · 10 minutes

**The coordinator splits a topic into three questions, sends each to the researcher, and hands the findings to a writer.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05b.html

## The idea

**Task decomposition** is the coordinator's real job: break a big question into smaller ones that together cover it. Then **delegate** each to a specialist and **combine** the results. Here the team has two specialists: a researcher (with web search) and a writer (no tools).

## Before you start

- Keep working in the `agents-first-steps` folder from the previous lab, in the same Codex chat (desktop app or VS Code).
- Behind? Copy the previous lab's finished code from its `scripts/` folder.

## Step 1 · Write team.py

Paste this prompt into Codex:

```text
Create team.py from one_specialist.py. Keep the code as plain as possible: no try/except, no classes, no helper functions, no argparse. Change the researcher's instructions to "Research ONE sub-question with web_search. Reply with 2 short findings, each with its source URL." Add writer = Agent(name="Writer", model="gpt-6-luna", instructions="Write a short report from the findings you are given: a title, one paragraph per sub-question, then a list of sources. Use only the findings."). Give the coordinator two tools, researcher.as_tool(...) and writer.as_tool(...), and these instructions: "You lead a research team. 1. Split the topic into exactly 3 sub-questions. 2. Call the researcher once for each sub-question. 3. Give the writer all the findings. 4. Reply with the writer's report, unchanged." Run with Runner.run_sync(coordinator, sys.argv[1], max_turns=12). Before the report, print one line per tool call in result.new_items whose type is tool_call_item: "Coordinator ->", raw_item.name and the first 90 characters of raw_item.arguments.
```

Run it in your terminal:

```bash
uv run team.py "How are Singapore SMEs using AI agents in customer service?"
```

**Checkpoint.** Three `Coordinator -> researcher` lines, each with a different sub-question, one `Coordinator -> writer` line, then the report with its sources.

## What just happened

- Read the three sub-questions. That split is the coordinator's plan; if it leaves a gap, the whole report has that gap, however good each researcher is.
- The three researcher calls are independent: a production system runs them in parallel.
- Codex works the same way. Ask it to "spawn one subagent per sub-question, wait for all, then summarise" and it opens a subagent thread for each; the ChatGPT desktop app and VS Code show each thread.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | runs of the reference solution (model runs marked pending until recorded) |
| `Lab-05b-Instructions.pdf` | this page as a PDF |

**Reference solution written and checked on 1 Dec 2026.** The prompts were written from it; Codex's code will differ in detail. Model runs not yet recorded are marked pending in `sample-output.txt`.
