# Develop AI Agents with OpenAI Agent Development Kit

Start with one prompt to gpt-6-luna and finish with a team of agents that researches any topic and writes a Word report. Five topics, each in the same rhythm: watch a simulation, build the idea in small labs, watch the realistic demo, then vibe-code your own with Codex.

| Course detail | Information |
|---|---|
| Course code | `TGS-2024042309` |
| Programme | WSQ |
| Duration | 2 days / 16 hours (14 hours of training, 2 hours of assessment) |
| Courseware release | Trainer slides v9.0, Lesson Plan v9.0, Learner Guide v9.0 (2 Dec 2026) |
| Labs and simulators | [One page for every topic: simulation, small labs, demo, your turn, quiz. Topic 1 and 2 simulations run live on gpt-6-luna with your own key; Topics 3 to 5 have their step-by-step pages, simulators to follow](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/sim/) |
| Lab prompt pages | [All 26 labs with copy-ready prompts](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/labs.html) |
| Registration | [View course details and register](https://www.tertiarycourses.com.sg/wsq-develop-ai-agents-with-openai-agent-development-kit.html) |
| Funding | 50% course fee funding for Singapore Citizens and PRs aged 21 and above; up to 70% for Singapore Citizens aged 40 and above and for SMEs. Eligibility and current terms apply. |

![Lab 3E: a tool guardrail denies the $780 refund and the chatbot escalates to a person](screenshot.png)

*Lab 3E on the CasaLuma Home website: the tool input guardrail denies Arjun's $780 refund (red chip) and Luma escalates to a person.*

## About the course

A two-day WSQ course for people who want to build AI agents, not just chat with them. Every topic runs the same way:

1. **Simulation, no code.** Step the idea through an animation first.
2. **Small labs, plain code.** Each one adds one idea, in 15 to 40 lines you can read top to bottom.
3. **Demo of the PP task.** The realistic version, vibe-coded: a customer resolution agent, a RAG chatbot, guardrails, an MCP server, a multi-agent research team.
4. **Your turn.** Vibe-code your own system with Codex and paste a screenshot into the Practical Performance (PP) assessment.
5. **Quiz.** At the end of each topic, scan the QR code on the slide and take the topic's scenario quiz in the TMS: 8 questions for Topic 1, 7 for Topic 2 and 5 for Topics 3 to 5.

One project runs through the course: every CasaLuma lab (1G, 2E, 3A to 3E, 4D and 5E) builds on the last in the same `casaluma-agent` folder, and each topic's demo ends in the shop's website chatbot.

Every lab uses **Codex**: in the ChatGPT desktop app or the Codex extension in VS Code. You paste a prompt, read the code Codex writes, run it, and check it against the lab's checkpoint. The code uses OpenAI's **Agents SDK for Python** (`pip install openai-agents`) and runs on **gpt-6-luna**. You write the agentic loop by hand once, in Lab 1E; from Lab 1F on, every lab builds on the SDK's `Agent` and `Runner.run`.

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
| 1 · Create your first agentic loop with the OpenAI SDK | [1A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01a.html) first prompt · [1B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01b.html) terminal chatbot · [1C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01c.html) Firecrawl search tool · [1D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01d.html) Wikipedia tool · [1E](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01e.html) the agentic loop by hand · [1F](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01f.html) the same agent with Agent and Runner | [1G](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01.html) customer resolution agent and shop chatbot | LO1 |
| 2 · Ground the agent's responses with RAG | [2A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02a.html) upload to a vector store · [2B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02b.html) build the RAG · [2C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02c.html) semantic chunking · [2D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02d.html) re-ranking | [2E](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02.html) RAG chatbot over CasaLuma's policies, on Lab 1G's project | LO2 |
| 3 · Protect your agentic system with guardrails | [3A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-03a.html) prompt injection and a jailbreak land on Luma, then an input guardrail blocks them · [3B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-03b.html) Luma leaks another customer's details, then an output guardrail stops it · [3C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-03c.html) a phrase-list input guardrail in front · [3D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-03d.html) a pattern-matching output guardrail | [3E](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-03.html) tool guardrails that stop the $780 refund | LO3 |
| 4 · Reuse tools with MCP | [4A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04a.html) a third-party MCP server · [4B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04b.html) your own MCP server and client · [4C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04c.html) an agent over MCP | [4D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04.html) one MCP server for two agent frameworks | LO4 |
| 5 · Build a multi-agent system | [5A](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05a.html) one specialist · [5B](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05b.html) a research team · [5C](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05c.html) traceability | [5D](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05.html) multi-agent team that writes a Word report · [5E](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05e.html) Luma becomes a team of specialists, on the website chatbot | LO5 |

Simulations: [the labs and simulators hub](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/sim/) (live, with your own OpenAI key) · step-through replays for [Topic 1](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html) and [Topic 2](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/rag.html).

Every lab folder holds `README.md` (the instructions), `Lab-…-Instructions.pdf`, `prompts.html` (the prompts with Copy buttons) and `sample-output.txt` (a reference run). The 20 small labs also hold `scripts/`, the finished code of that lab (for example Lab 1A `hello.py`, Lab 1B `chat.py`); the five demo labs are vibe-coded from their prompts. Each series' first prompt checks for uv (installing it if needed), builds the `.venv` and sets VS Code to open its terminal in that `.venv`.

### Before you start

1. Install Codex: the ChatGPT desktop app (choose **Codex**) or the Codex extension in VS Code.
2. Have an OpenAI API key and a Firecrawl API key ready. Each lab's first prompt creates `.env`; open it in your editor and paste the keys there yourself, never into the AI chat.
3. Paste the prompts one at a time. Under each prompt, a dark **Terminal** card holds the command that runs the code.

### A note on models

- **gpt-6-luna** runs every agent and every small lab, except the temperature demo in Lab 1B, which uses **gpt-4.1-mini** because gpt-6-luna does not accept `temperature` or `top_p`.
- **MCP (Topic 4)** uses the MCP Python SDK v2 (`MCPServer`).
- **Topic 5** covers how fine-tuned models are evaluated in its concept slides; its labs build a multi-agent system.

## In this repository

- [Trainer slides, PowerPoint](courseware/PPT-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v9.0.pptx) and [PDF](courseware/PPT-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v9.0.pdf)
- [Lesson Plan, Word](courseware/LP-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v9.0.docx) and [PDF](courseware/LP-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v9.0.pdf)
- [Learner Guide, Word](courseware/LG-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v9.0.docx) and [PDF](courseware/LG-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v9.0.pdf)
- [`labs/`](labs/): one folder per lab, 26 in all
- [`docs/`](docs/): the source of the [lab prompt pages](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/) (GitHub Pages)

Your API key stays on your machine: the labs read it from a `.env` file that is git-ignored.

## What isn't here

Assessment papers, answer keys, the Facilitator Guide, the Assessment Plan, source references and credentials stay private. Trainers and learners get them through the LMS.

## Provider

Provided by [Tertiary Infotech Academy Pte Ltd](https://www.tertiarycourses.com.sg/) (UEN 201200696W). CasaLuma Home, its customers, orders and policies are fictional, written for this course.
