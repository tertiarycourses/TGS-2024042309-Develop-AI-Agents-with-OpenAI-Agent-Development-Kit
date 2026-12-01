# Lab 1B: A terminal chatbot that remembers the conversation

> Topic 1 · Create your first agentic loop with the OpenAI SDK · LO1 (K1, A1) · Warm-up lab B of 5 before the main Lab 1F · gpt-6-luna · 7 minutes

**Keep typing, keep getting answers. You find out that the model forgets everything unless you send it again.**

**Lab page:** https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01b.html

## The idea

A chatbot is `hello.py` inside a loop. The model keeps nothing between calls, so the program keeps a list of every message and resends the whole list each time. The **system prompt** (OpenAI calls it `instructions`) says who the model is. `max_output_tokens` caps how much it may write.

Watch it first: open the [simulation for Lab 1B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html?lab=1b) and step through it.

## Before you start

- Keep working in the `llm-first-steps` folder from Lab 1A, in the same chat.
- Behind? Copy the previous lab's finished code from its `scripts/` folder.

## Step 1 · Write chat.py

Paste this prompt into Codex:

```text
Create chat.py: a terminal chatbot. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. Keep a list called history. In a while True loop: read a line with input("You: "); break on /bye; append it to history as a user message; call client.responses.create with model="gpt-6-luna", instructions=SYSTEM_PROMPT ("You are Luma, a friendly assistant for CasaLuma Home. Answer in at most three sentences."), input=history and max_output_tokens=1000; append the reply to history as an assistant message; print "Luma:" and the reply; then print how many messages are in the list and response.usage.input_tokens.
```

Run it in your terminal:

```bash
uv run chat.py
```

**Checkpoint.** Tell it your name, then ask `What is my name?`. It answers correctly. The list grows by two each turn and the input tokens grow with it: the whole list is sent every time.

## Step 2 · See sampling

Paste this prompt into Codex:

```text
Create sampling.py. Keep the code as plain as possible: no try/except, no classes, no helper wrappers, no argparse, no async. It uses the model gpt-4.1-mini, because gpt-6-luna does not accept temperature. For temperature 0.0 and then 1.5, send the prompt "Invent a name for a new scented candle. Reply with the name only." three times with client.responses.create(model="gpt-4.1-mini", input=PROMPT, temperature=temperature) and print the temperature and the name each time.
```

Run it in your terminal:

```bash
uv run sampling.py
```

**Checkpoint.** At temperature 0.0 the three names are the same or nearly so; at 1.5 they differ.

## What just happened

- **System prompt** (`instructions`): who the model is and how it should answer. Sent on every call.
- **User prompt**: what the person typed. **Assistant message**: what the model replied.
- **Model**: which network answers. **max_output_tokens**: the most it may write, thinking included.
- **Temperature** flattens or sharpens the odds of the next token; **top_p** keeps only the likeliest tokens. OpenAI's API has no top_k; other providers do.

## In this folder

| File | What it is |
|---|---|
| `README.md` | this page |
| `scripts/` | the finished code of this lab: compare it with what Codex wrote, or copy it if you fall behind |
| `prompts.html` | the prompts with Copy buttons |
| `sample-output.txt` | a live run on gpt-6-luna |
| `Lab-01b-Instructions.pdf` | this page as a PDF |

**Tested on 1 Dec 2026**: the reference solution (in `scripts/`) was run live on gpt-6-luna and the output saved in `sample-output.txt` (sampling.py could not be run that day: the test account had no credit for gpt-4.1-mini). The prompts were written from that solution; Codex's code will differ in detail.
