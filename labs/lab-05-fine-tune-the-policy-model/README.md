# Lab 5: Vibe-code a fine-tuned policy model and a second chatbot that runs without RAG

> Topic 5 · Fine-Tuning LLM Models · LO5 (K6, A6) · Vibe-coding lab · OpenAI fine-tuning API · OpenAI Agents SDK · 75 minutes (about 20 of them waiting for the training job)

**Lab 2 handed the model CasaLuma's policies at question time. Fine-tuning tries the other route: teach the policies into the model's weights, then ask with no search at all. In 75 minutes you check 97 training examples, fine-tune a model on them, put it behind a second chatbot on the shop website, and score base vs fine-tuned vs RAG on 15 questions none of them has seen.**

**Lab page:** copy every prompt from [this lab's prompt page](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/lab-05.html), or open `prompts.html` in this folder. [All five lab pages](https://tertiarycourses.github.io/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/).

Same project folder: `casaluma-agent`.

## Which model do you fine-tune?

The course's agents run on **gpt-6-luna**. OpenAI doesn't offer fine-tuning for any GPT-6 model, so this lab fine-tunes **gpt-4.1-mini-2025-04-14**, the model OpenAI's fine-tuning API accepts for supervised fine-tuning (its documentation lists the gpt-4.1 family). OpenAI has scheduled gpt-4.1-mini to shut down on **14 January 2027**. The model is one setting, `FT_BASE_MODEL` in `.env`, so when OpenAI opens fine-tuning on a newer model you change one line.

Training 97 short examples for 3 epochs is roughly 30,000 training tokens. Check OpenAI's current fine-tuning price on its pricing page; it is a few US dollars at most at the time of writing.

## What you'll build

```
  finetune/training.jsonl (97)  validation.jsonl (37)      eval_questions.json (15, never trained on)
        |                                                        |
        v                                                        |
  fine_tune.py: upload -> fine_tuning.jobs.create -> wait        |
        |                                                        |
        v                                                        v
  ft:gpt-4.1-mini-...:casaluma-policy  ---------------->  compare.py scores three systems:
        |                                                   A base model, no RAG
        v                                                   B fine-tuned, no RAG   (chatbot 2)
  policy_bot.py + /policy page on the website              C RAG agent, gpt-6-luna (chatbot 1)
```

## What's in this folder

| File | What it is |
|---|---|
| `starter/finetune/training.jsonl` | 97 training examples written from CasaLuma's seven policies: 36 policy facts, each asked 2 or 3 ways, plus "not covered" refusals |
| `starter/finetune/validation.jsonl` | 37 validation examples, worded differently from the training questions |
| `starter/finetune/eval_questions.json` | 15 held-out questions with the facts a correct answer must contain |
| `prompts.html` | every prompt below, each with a Copy button |
| `solution/` | our finished code at the end of this lab |
| `sample-output.txt` | the reference run of `check_data.py` |
| `Lab-05-Instructions.pdf` | this page as a PDF |

**Tested on 28 Nov 2026** by building the reference solution and running `check_data.py`, `policy_bot.py`, the `/policy` page and `compare.py` against offline stand-ins (no API key was available to the course team that day, so no real training job ran). The fine-tuning call follows OpenAI's current supervised fine-tuning guide. Your trainer runs a live job before class.

## Step 1 · Get and check the training data (10 minutes)

### Prompt 1

```text
Read AGENTS.md. Prepare fine-tuning data.

1. Create a folder finetune/ and download these three files into it from
   https://raw.githubusercontent.com/tertiarycourses/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit/main/labs/lab-05-fine-tune-the-policy-model/starter/finetune/
   training.jsonl, validation.jsonl, eval_questions.json
2. Add to .gitignore: ft_job.txt, ft_model.txt
3. Create check_data.py: for training.jsonl and validation.jsonl, check every line has messages with roles exactly
   system, user, assistant; print the number of examples and a rough token count (characters / 4). Fail if training
   has fewer than 10 examples. Then check that no question in eval_questions.json also appears in training.jsonl.
   Print "OK: ready to fine-tune" or the number of problems.
4. Show me one training example, pretty-printed.
```

**Run it in your terminal**, in your project folder:

```bash
uv run check_data.py
```

**Checkpoint.** `training.jsonl: 97 examples`, `validation.jsonl: 37 examples`, `15 held-out questions, 0 also in the training data`, then `OK: ready to fine-tune`. Each example is a whole tiny conversation: a system prompt, a customer question, and the answer you want, word for word.

## Step 2 · Start the fine-tuning job (10 minutes, then it trains on its own)

### Prompt 2

```text
Create fine_tune.py with the OpenAI Python SDK.

- BASE_MODEL = os.getenv("FT_BASE_MODEL", "gpt-4.1-mini-2025-04-14"), with a comment that GPT-6 models cannot be
  fine-tuned and that OpenAI lists gpt-4.1-mini's shutdown as 14 Jan 2027.
- start(): upload finetune/training.jsonl and finetune/validation.jsonl with client.files.create(purpose="fine-tune"),
  then client.fine_tuning.jobs.create(model=BASE_MODEL, training_file=..., validation_file=..., suffix="casaluma-policy",
  method={"type": "supervised", "supervised": {"hyperparameters": {"n_epochs": 3}}}). Save the job id to ft_job.txt
  straight away and print it.
- wait(job_id): every 30 seconds print any new job events (time and message, oldest first) until the status is
  succeeded, failed or cancelled. On success write job.fine_tuned_model to ft_model.txt and print it; on failure print
  the error message.
- uv run fine_tune.py starts and waits; uv run fine_tune.py --status waits on the job in ft_job.txt.
```

**Run it in your terminal**, in your project folder:

```bash
uv run fine_tune.py
```

**Checkpoint.** Two uploaded file ids, then `Started fine-tuning job ftjob-...`, then events such as `Validating training file`, `Fine-tuning job started`, `Step 10/...: training loss=...`. **Leave it running** (10 to 30 minutes) and go on to Step 3 in a second terminal. If you close the terminal, `uv run fine_tune.py --status` picks the job up again.

## Step 3 · Generate more data while it trains (optional, 10 minutes)

### Prompt 3

```text
Create gen_training_data.py: synthetic data generation. For every policy chunk from rag.chunk_policies(), ask
gpt-6-luna (client.responses.parse with a Pydantic model QAList of {question, answer} pairs) for 3 different customer
questions that the section answers, each with a 1-3 sentence answer that uses ONLY facts from the section, one of them
describing a situation rather than asking directly. Use the same system prompt as training.jsonl. Write them to
finetune/generated.jsonl (do NOT touch training.jsonl) and print how many pairs each chunk produced.
```

**Run it in your terminal**, in your project folder:

```bash
uv run gen_training_data.py
```

**Checkpoint.** About 78 new examples in `finetune/generated.jsonl`. Open it and read ten. Would you train on all of them? This is how teams make more training data; reading it before training is how they avoid teaching the model a mistake.

## Step 4 · The second chatbot: fine-tuned, no RAG (15 minutes)

### Prompt 4

```text
Create the second chatbot, which uses only the fine-tuned model: no tools, no RAG.

- policy_bot.py: SYSTEM = the same system prompt as training.jsonl. make_agent(model_id, name) returns an Agent with
  instructions=SYSTEM and model=OpenAIChatCompletionsModel(model=model_id, openai_client=AsyncOpenAI()) (fine-tuned
  models are served through Chat Completions). fine_tuned_id() reads ft_model.txt and exits with a clear message if it
  doesn't exist. ask_async(question) runs the agent and returns the reply. As a script it prints the model id and the
  answer to its first argument.
- app.py: GET /policy serves static/policy.html; POST /api/policy-chat {"message"} returns {"reply", "model"} from
  policy_bot.
- static/policy.html: the storefront header, a heading "Ask about our policies", a badge "Fine-tuned model · no RAG ·
  no tools", three example-question buttons, a chat panel, and the model id under it. Add a "Policy assistant" link
  to the main page's navigation.
```

When `fine_tune.py` prints `Job succeeded`, **run it in your terminal**, in your project folder:

```bash
uv run policy_bot.py "How much do you charge to assemble a bookshelf?"
```

```bash
uv run uvicorn app:app --reload --port 8000
```

Open <http://127.0.0.1:8000/policy> and ask three policy questions.

**Checkpoint.** The bot answers **$49 per item** without searching anything; the model id starts with `ft:gpt-4.1-mini`. Ask something the policies don't cover ("Do you sell electric scooters?"): it should say it isn't covered, because you trained it to.

> **Assessment evidence (PP Task 5):** take one screenshot of the `/policy` page showing a policy answer from the fine-tuned model, with the model id visible. Write down your three `compare.py` scores from Step 5 for the answer.

## Step 5 · Evaluate: base vs fine-tuned vs RAG (15 minutes)

### Prompt 5

```text
Write compare.py. Load finetune/eval_questions.json (15 questions, never trained on). Answer every question with three
systems and score them: a question scores 1 when the reply matches every regex in must_contain (case-insensitive,
wrapped in \b(...)\b).
  A  base model, no RAG: make_agent(BASE_MODEL) from policy_bot, with the same system prompt
  B  fine-tuned, no RAG: make_agent(fine_tuned_id())
  C  RAG agent: run_agent_async from agent.py (gpt-6-luna + search_policies); connect() once before, disconnect() after
Print a table with one row per question (first 60 characters) and a ✓ or · per system, then each system's total out
of 15 and its average seconds per answer.
```

**Run it in your terminal**, in your project folder:

```bash
uv run compare.py
```

**Checkpoint.** Expect **A** to score low: the base model has never seen CasaLuma's policies and guesses typical retail answers. **B** should score far higher than A on questions close to its training, and slip on questions that combine or reword facts (200 Club points means working out $10). **C** should score highest, and it is the only one that stays right after a policy changes, because it reads the policy every time. Write down your three scores.

## The decision you just measured

| You need | Use | Because |
|---|---|---|
| Facts that change (fees, dates, stock) | RAG | edit a policy file, run `ingest.py`, done; answers cite their source |
| A fixed style, tone or format, or a short answer in one call | fine-tuning | the behaviour is in the weights: shorter prompts, faster answers |
| Both | fine-tune for behaviour, RAG for facts | the usual production pattern |

## Run it

| What | Command |
|---|---|
| Check the data | `uv run check_data.py` |
| Start a fine-tuning job | `uv run fine_tune.py` |
| Re-attach to a running job | `uv run fine_tune.py --status` |
| Generate more data | `uv run gen_training_data.py` |
| Ask the fine-tuned model | `uv run policy_bot.py "your question"` |
| Both chatbots on the website | `uv run uvicorn app:app --reload --port 8000` (shop at `/`, policy assistant at `/policy`) |
| Score base vs fine-tuned vs RAG | `uv run compare.py` |

## Explain it back (with your trainer)

- **1.** CasaLuma raises the delivery fee to $18 tomorrow. What do you do for chatbot 1 (RAG)? For chatbot 2 (fine-tuned)? Which is cheaper and faster to fix?
- **2.** Why must the evaluation questions never appear in the training data? What would your score mean if they did?
- **3.** Your fine-tuned model scored 11/15. Name two things you'd try before deciding fine-tuning "works".

## Troubleshooting

| You see | Fix prompt |
|---|---|
| `model ... is not available for fine-tuning` | "Set FT_BASE_MODEL in .env to a model OpenAI's fine-tuning guide currently lists." Ask your trainer which. |
| `invalid training file` | Run `uv run check_data.py`; every line must have system, user and assistant messages. |
| The job takes more than 30 minutes | Queues vary. Do Step 3, or use `uv run fine_tune.py --status` later. |
| `No ft_model.txt yet` | The job hasn't succeeded yet: `uv run fine_tune.py --status`. |
| The /policy page says "Couldn't reach the server" | "Check that app.py has the /api/policy-chat route and that ft_model.txt exists." |
