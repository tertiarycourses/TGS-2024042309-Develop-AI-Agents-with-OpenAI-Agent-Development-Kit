# Develop AI Agents with OpenAI Agent Development Kit

Start with one prompt to gpt-6-luna and finish with a team of agents that researches any topic and writes a Word report. Five topics, each in the same rhythm: watch a simulation, build the idea in small labs, watch the realistic demo, then vibe-code your own with Codex.

| Course detail | Information |
|---|---|
| Course code | `TGS-2024042309` |
| Programme | WSQ |
| Duration | 2 days / 16 hours (14 hours of training, 2 hours of assessment) |
| Courseware release | Trainer slides v8.5, Lesson Plan v8.5, Learner Guide v8.5 (1 Dec 2026) |
| Labs and simulators | [One page for every topic: simulation, small labs, demo, your turn, quiz. Topic 1 and 2 simulations run live on gpt-6-luna with your own key; Topics 3 to 5 follow](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/sim/) |
| Lab prompt pages | [All 22 labs with copy-ready prompts](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/labs.html) |
| Registration | [View course details and register](https://www.tertiarycourses.com.sg/wsq-develop-ai-agents-with-openai-agent-development-kit.html) |
| Funding | 50% course fee funding for Singapore Citizens and PRs aged 21 and above; up to 70% for Singapore Citizens aged 40 and above and for SMEs. Eligibility and current terms apply. |

![Lab 3C: the pre-tool hook denies the $780 refund and the chatbot escalates to a person](screenshot.png)

*Lab 3C on the CasaLuma Home website: the pre-tool hook denies Arjun's $780 refund (red chip) and Luma escalates to a person.*

## About the course

A two-day WSQ course for people who want to build AI agents, not just chat with them. Every topic runs the same way:

1. **Simulation, no code.** Step the idea through an animation first.
2. **Small labs, plain code.** Each one adds one idea, in 15 to 40 lines you can read top to bottom.
3. **Demo of the PP task.** The realistic version, vibe-coded: a customer resolution agent, a RAG chatbot, hooks, an MCP server, a multi-agent research team.
4. **Your turn.** Vibe-code your own system with Codex and paste a screenshot into the Practical Performance (PP) assessment.
5. **Quiz.** A scenario quiz in the LMS: 8 questions for Topic 1, 7 for Topic 2 (each includes the question behind every lab simulator) and 5 for Topics 3 to 5.

Every lab uses **Codex**: in the ChatGPT desktop app or the Codex extension in VS Code. You paste a prompt, read the code Codex writes, run it, and check it against the lab's checkpoint. The code uses OpenAI's **Agents SDK for Python** (`pip install openai-agents`) and runs on **gpt-6-luna**.

## Learning outcomes

By the end of the course you will be able to:

- **LO1** Analyze AI applications using large language models (LLM).
- **LO2** Establish LLM algorithm methodologies with word embedding and vector databases.
- **LO3** Identify and evaluate strengths, limitations of LLM applications, and effectiveness in various tasks.
- **LO4** Assess LLM application feasibility in product development using function calling and LangChain.
- **LO5** Evaluate and fine-tune LLM models for application improvement.

## Topics and labs

| Topic | Small labs (plain code) | Demo of the PP task (vibe-coded) | LO |
|---|---|---|---|
| 1 · OpenAI LLM and Agentic Loop | [1A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01a.html) first prompt · [1B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01b.html) terminal chatbot · [1C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01c.html) Firecrawl search tool · [1D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01d.html) Wikipedia tool · [1E](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01e.html) the agentic loop, by hand and with Agent | [1F](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01.html) customer resolution agent on a shop website | LO1 |
| 2 · RAG | [2A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02a.html) vector store · [2B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02b.html) RAG as a tool · [2C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02c.html) chunking · [2D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02d.html) re-ranking | [2E](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02.html) RAG chatbot over company policies | LO2 |
| 3 · Hooks | [3A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-03a.html) pre-hook vs prompt injection · [3B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-03b.html) post-hook vs a PDPA data leak | [3C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-03.html) hooks on the customer resolution agent | LO3 |
| 4 · MCP | [4A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04a.html) a third-party MCP server · [4B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04b.html) your own MCP server and client · [4C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04c.html) an agent over MCP | [4D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04.html) MCP server for the four support tools | LO4 |
| 5 · Multi-Agent System | [5A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05a.html) one specialist · [5B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05b.html) a research team · [5C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05c.html) traceability | [5D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05.html) research team that writes a Word report | LO5 |

Simulations: [the labs and simulators hub](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/sim/) (live, with your own OpenAI key) · step-through replays for [Topic 1](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html) and [Topic 2](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/rag.html).

Every lab folder holds `README.md` (the instructions), `Lab-…-Instructions.pdf`, `prompts.html` (the prompts with Copy buttons) and `sample-output.txt` (a reference run). The 17 small labs also hold `scripts/`, the finished code of that lab (for example Lab 1A `hello.py`, Lab 1B `chat.py`); the five demo labs are vibe-coded from their prompts. Each series' first prompt checks for uv (installing it if needed), builds the `.venv` and sets VS Code to open its terminal in that `.venv`.

### Before you start

1. Install Codex: the ChatGPT desktop app (choose **Codex**) or the Codex extension in VS Code.
2. Have an OpenAI API key and a Firecrawl API key ready. Each lab's first prompt creates `.env`; open it in your editor and paste the keys there yourself, never into the AI chat.
3. Paste the prompts one at a time. Under each prompt, a dark **Terminal** card holds the command that runs the code.

### A note on models

- **gpt-6-luna** runs every agent and every small lab. It does not accept `temperature` or `top_p`.
- **MCP (Topic 4)** uses the MCP Python SDK v2 (`MCPServer`).
- **Topic 5** covers how fine-tuned models are evaluated in its concept slides; its labs build a multi-agent system.

## In this repository

- [Trainer slides, PowerPoint](courseware/PPT-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.5.pptx) and [PDF](courseware/PPT-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.5.pdf)
- [Lesson Plan, Word](courseware/LP-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.5.docx) and [PDF](courseware/LP-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.5.pdf)
- [Learner Guide, Word](courseware/LG-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.5.docx), [PDF](courseware/LG-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.5.pdf) and [Markdown](courseware/LG-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.5.md)
- [`labs/`](labs/): one folder per lab, 22 in all
- [`docs/`](docs/): the source of the [lab prompt pages](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/) (GitHub Pages)

Your API key stays on your machine: the labs read it from a `.env` file that is git-ignored.

## What isn't here

Assessment papers, answer keys, the Facilitator Guide, the Assessment Plan, source references and credentials stay private. Trainers and learners get them through the LMS.

## Provider

Provided by [Tertiary Infotech Academy Pte Ltd](https://www.tertiarycourses.com.sg/) (UEN 201200696W). CasaLuma Home, its customers, orders and policies are fictional, written for this course.
