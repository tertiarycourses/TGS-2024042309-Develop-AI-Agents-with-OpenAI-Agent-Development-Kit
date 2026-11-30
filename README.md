# Develop AI Agents with OpenAI Agent Development Kit

Build one customer support agent on the OpenAI Agents SDK, then make it better five ways: put it on a shop website, ground it in company policies with RAG, enforce the refund rule with hooks, serve its tools over MCP, and fine-tune a policy model.

| Course detail | Information |
|---|---|
| Course code | `TGS-2024042309` |
| Programme | WSQ |
| Duration | 2 days / 16 hours (14 hours of training, 2 hours of assessment) |
| Courseware release | Trainer slides v8.0, Lesson Plan v8.0, Learner Guide v8.0 (28 Nov 2026); lab site updated 1 Dec 2026 |
| Lab prompt pages | [Labs grouped by topic: 1A to 1F, 2A to 2E, then 3 to 5, with copy-ready prompts](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/) |
| Simulations | [Animated walk-through of Labs 1A to 1F: one prompt, chat, tools, the agentic loop (curl, Python, Agents SDK)](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/loop.html) |
| RAG simulations | [Step RAG through Labs 2A to 2D with no code: vector store, RAG as a tool, chunking, re-ranking](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/rag.html) |
| Registration | [View course details and register](https://www.tertiarycourses.com.sg/wsq-develop-ai-agents-with-openai-agent-development-kit.html) |
| Funding | Up to 70% course fee funding for eligible learners and employers. Eligibility and current terms apply. |

![Lab 3: the pre-tool hook denies the $780 refund and the chatbot escalates to a person](screenshot.png)

*Lab 3 on the CasaLuma Home website: the pre-tool hook denies Arjun's $780 refund (red chip) and Luma escalates to a person.*

## About the course

A two-day WSQ course for people who want to build AI agents, not just chat with them. You work on one fictional shop, **CasaLuma Home**, and one agent, **Luma**, from the first prompt to a fine-tuned model. Every lab is vibe-coded: you paste a prompt into your AI coding tool (Claude Code, Codex, Cursor, Antigravity or similar), read the code it writes, run it, and check it against the lab's checkpoint.

The course title keeps "Agent Development Kit"; the code uses OpenAI's current **Agents SDK for Python** (`pip install openai-agents`). The agents run on **gpt-6-luna**, OpenAI's efficient GPT-6 model (US$0.10 per million input tokens and US$0.50 per million output tokens on 28 Nov 2026), so a whole lab costs a few cents.

## Learning outcomes

By the end of the course you will be able to:

- **LO1** Analyze AI applications using large language models (LLM).
- **LO2** Establish LLM algorithm methodologies with word embedding and vector databases.
- **LO3** Identify and evaluate strengths, limitations of LLM applications, and effectiveness in various tasks.
- **LO4** Assess LLM application feasibility in product development using function calling and LangChain.
- **LO5** Evaluate and fine-tune LLM models for application improvement.

## Topics covered

| Topic | Title | LO | Lab |
|---|---|---|---|
| 1 | Fundamentals of Large Language Models (LLM) | LO1 | Lab 1 |
| 2 | Word Embedding and Vector Databases | LO2 | Lab 2 |
| 3 | Evaluating LLM Tasks | LO3 | Lab 3 |
| 4 | Introduction to Function Calling and LangChain | LO4 | Lab 4 |
| 5 | Fine-Tuning LLM Models | LO5 | Lab 5 |

## Labs: vibe-code one agent in five steps

All five labs happen in one project folder, `casaluma-agent`. Each starts where the last one ended. Open the [prompt pages](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/): every prompt and every terminal command has its own Copy button.

| Lab | Prompt page | What you build | Folder |
|---|---|---|---|
| 1 | [Lab 1 prompts](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-01.html) | A customer resolution agent with four tools and the agentic loop, on a shop website with a chatbot, plus test cases | [lab-01](labs/lab-01-customer-resolution-agent-and-chatbot/) |
| 2 | [Lab 2 prompts](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-02.html) | A Chroma vector database of seven company policies; the same chatbot answers policy questions with RAG and citations | [lab-02](labs/lab-02-rag-chatbot-with-chroma/) |
| 3 | [Lab 3 prompts](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-03.html) | A pre-tool hook that sends refunds above $500 to a person, a post-tool hook that cleans raw data, and attack test cases | [lab-03](labs/lab-03-pre-and-post-tool-hooks/) |
| 4 | [Lab 4 prompts](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-04.html) | An MCP server for the four tools, used by the OpenAI agent and a LangChain agent, tested on different use cases | [lab-04](labs/lab-04-mcp-server-for-the-tools/) |
| 5 | [Lab 5 prompts](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05.html) | Training data for fine-tuning, a fine-tuned policy model, a second chatbot without RAG, and a base vs fine-tuned vs RAG evaluation | [lab-05](labs/lab-05-fine-tune-the-policy-model/) |

Every lab folder holds:

- `Lab-NN-Instructions.pdf`: the lab instructions as a PDF;
- `README.md`: the same instructions on GitHub;
- `prompts.html`: the prompt page, offline;
- `solution/`: the reference code at the end of the lab;
- `sample-output.txt`: a reference run;
- `starter/`: the data files the first prompt downloads (Labs 1, 2 and 5).

![The lab prompt pages: one card per lab, with links to the prompts, the folder, the PDF and the solution](screenshot-prompts.png)

### Before Lab 1

1. Open your AI coding tool in a new, empty folder called `casaluma-agent`.
2. Have an OpenAI API key ready. Lab 1's first prompt creates `.env`; open it in your editor and paste the key there yourself, never into the AI chat.
3. Paste the prompts one at a time. Under each prompt, a dark **Terminal** card holds the command that runs the code.

### A note on models

- **gpt-6-luna** runs every agent. If your API project has no access yet, set `OPENAI_MODEL=gpt-6.1-terra` in `.env`.
- **Fine-tuning (Lab 5)** uses `gpt-4.1-mini-2025-04-14`, because OpenAI does not offer fine-tuning on any GPT-6 model. OpenAI lists gpt-4.1-mini's shutdown as 14 January 2027; the base model is one setting, `FT_BASE_MODEL`.
- **MCP (Lab 4)** uses the MCP Python SDK v2 (`MCPServer`). The labs bridge MCP tools into LangChain directly, because `langchain-mcp-adapters` 0.3.1 does not work with MCP v2.

## In this repository

- [Trainer slides, PowerPoint](courseware/PPT-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.0.pptx) and [PDF](courseware/PPT-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.0.pdf)
- [Lesson Plan, Word](courseware/LP-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.0.docx) and [PDF](courseware/LP-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.0.pdf)
- [Learner Guide, Word](courseware/LG-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.0.docx), [PDF](courseware/LG-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.0.pdf) and [Markdown](courseware/LG-Develop%20AI%20Agents%20with%20OpenAI%20Agent%20Development%20Kit-v8.0.md)
- [`labs/`](labs/): one folder per lab (Topic 1: 1A to 1F; Topic 2: 2A to 2E)
- [`docs/`](docs/): the source of the [lab prompt pages](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/) (GitHub Pages)

Your API key stays on your machine: the labs read it from a `.env` file that is git-ignored.

## What isn't here

Assessment papers, answer keys, the Facilitator Guide, the Assessment Plan, source references and credentials stay private. Trainers and learners get them through the LMS.

## Provider

Provided by [Tertiary Infotech Academy Pte Ltd](https://www.tertiarycourses.com.sg/) (UEN 201200696W). CasaLuma Home, its customers, orders and policies are fictional, written for this course.
