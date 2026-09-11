# Develop AI Agents with OpenAI Agent Development Kit
**Course Code:** TGS-2024042309  
**Version:** v7.0  
**TSC:** ICT-TEM-4034-1.1 Artificial Intelligence Application in Product Development
## Learning outcomes
- LO1 Analyse AI applications using large language models and an observable agent loop.
- LO2 Establish LLM methodologies using embeddings, vector stores and retrieval-augmented generation.
- LO3 Identify and evaluate strengths, limitations and effectiveness of LLM applications and agent workflows.
- LO4 Assess product-development feasibility using tools, handoffs, agents-as-tools and Model Context Protocol.
- LO5 Evaluate and improve agent behaviour through guardrails, tracing, evaluation and model optimisation.

## End-to-end architecture
1. Surface and applicability decision
2. Repository reconnaissance and scoped instruction hierarchy
3. Outcome contract, plan and permission boundary
4. Minimal implementation and reviewed diff
5. Focused tests, regression checks and browser evidence
6. Golden-task comparison against baseline
7. Human-governed pilot, expand, hold or stop decision

## Topic 1: OpenAI API and Agents SDK Runtime

Select the appropriate OpenAI agent runtime, then build a typed Python agent and inspect its run loop, tool calls, structured output, session state and failure states.

### Select an agent runtime

**Mechanism:** Classify workload → Choose state owner → Choose execution boundary → Verify lifecycle  
**Fields:** runtime, state_owner, execution_environment, tool_owner  
**Measure:** Workloads placed on the intended runtime  
**Control:** Use Agents API for an OpenAI-managed Codex harness, Agents SDK for an application-controlled loop, or Responses API for direct model control.  
**Evidence:** Runtime decision record with state and tool ownership

### Responses API request contract

**Mechanism:** Create client → Submit input → Receive items → Read output  
**Fields:** model, input, output_text, usage  
**Measure:** Schema-valid responses per run  
**Control:** Use the official client, explicit model and typed request contract.  
**Evidence:** Recorded response id, output and usage

### Agents SDK execution loop

**Mechanism:** Accept goal → Call model → Execute tool → Stop or loop  
**Fields:** instructions, tools, max_turns, final_output  
**Measure:** Runs ending in a verified terminal state  
**Control:** Set turn budgets, tool boundaries and observable completion criteria.  
**Evidence:** Run result plus ordered new_items

### Agent instructions and context

**Mechanism:** Load policy → Add run context → Interpret input → Constrain action  
**Fields:** name, instructions, context, input  
**Measure:** Required context fields present  
**Control:** Keep secrets outside prompts and pass typed local context.  
**Evidence:** Instruction version and context schema

### Function tool schema generation

**Mechanism:** Decorate function → Infer schema → Validate args → Return result  
**Fields:** tool_name, description, parameters, result  
**Measure:** Valid calls divided by attempted calls  
**Control:** Use precise docstrings, types and Pydantic validation.  
**Evidence:** Tool schema and captured call arguments

### Structured output contract

**Mechanism:** Define model → Attach output_type → Validate result → Handle refusal  
**Fields:** BaseModel, output_type, final_output, refusal  
**Measure:** Outputs passing strict validation  
**Control:** Use typed outputs and fail closed on validation errors.  
**Evidence:** Validated object or explicit error

### Async, sync and streaming runners

**Mechanism:** Choose runner → Start run → Consume events → Finalize state  
**Fields:** run, run_sync, run_streamed, stream_events  
**Measure:** Time to first useful event and total completion  
**Control:** Match runner mode to application concurrency and event needs.  
**Evidence:** Event timeline and final result

### Sessions and conversation state

**Mechanism:** Open session → Load history → Run agent → Persist items  
**Fields:** session_id, input_items, new_items, last_response_id  
**Measure:** Turns recovered with correct context  
**Control:** Use stable scoped identifiers and explicit lifecycle controls.  
**Evidence:** Session rows tied to one synthetic user

### Agent error and retry policy

**Mechanism:** Classify error → Check safety → Retry boundedly → Escalate  
**Fields:** error_type, attempt, backoff, status  
**Measure:** Recovered transient failures without duplicates  
**Control:** Retry only idempotent operations and record attempt state.  
**Evidence:** Error log with terminal decision

## Topic 2: Retrieval-Augmented Generation Agents

Create, test and diagnose a grounded RAG agent using embeddings, chunk metadata, vector search and cited responses.

### Embedding vector contract

**Mechanism:** Normalize text → Embed input → Store vector → Compare query  
**Fields:** text, embedding, dimensions, distance  
**Measure:** Relevant-neighbour recall at k  
**Control:** Record embedding model and reject mismatched dimensions.  
**Evidence:** Vector metadata and similarity scores

### Cosine similarity

**Mechanism:** Take vectors → Dot product → Normalize norms → Rank score  
**Fields:** vector_a, vector_b, dot, cosine  
**Measure:** cosine=(a dot b)/(|a||b|)  
**Control:** Use similarity only for retrieval ranking and evaluate against labelled queries.  
**Evidence:** Worked numeric similarity calculation

### Chunking and metadata

**Mechanism:** Parse source → Split units → Add metadata → Index chunks  
**Fields:** chunk_id, source_id, section, updated_at  
**Measure:** Answerable queries with a relevant chunk  
**Control:** Keep stable IDs, source path and section metadata.  
**Evidence:** Indexed chunk manifest

### Vector store lifecycle

**Mechanism:** Create store → Upload files → Index content → Query store  
**Fields:** vector_store_id, file_id, status, expires_after  
**Measure:** Files completed divided by files submitted  
**Control:** Poll status and block queries until completed.  
**Evidence:** Vector store file status list

### File search tool

**Mechanism:** Attach store → Submit question → Retrieve chunks → Compose answer  
**Fields:** file_search, vector_store_ids, max_num_results, annotations  
**Measure:** Cited-answer accuracy on frozen questions  
**Control:** Require annotations and inspect retrieval results.  
**Evidence:** Answer with file citations and scores

### Grounding and claim ledger

**Mechanism:** Extract claim → Link chunk → Check support → Label uncertainty  
**Fields:** claim_id, chunk_id, support, confidence  
**Measure:** Material claims with direct support  
**Control:** Review claim-to-chunk entailment, not citation presence alone.  
**Evidence:** Claim ledger with PASS or REPAIR

### RAG evaluation set

**Mechanism:** Sample questions → Freeze expected source → Run retrieval → Score answer  
**Fields:** query_id, gold_chunk, retrieved_k, answer_grade  
**Measure:** Recall@k and grounded answer rate  
**Control:** Include core, edge, ambiguous and unanswerable cases.  
**Evidence:** Versioned evaluation CSV

### Retrieval security boundary

**Mechanism:** Classify source → Sanitize content → Limit tools → Review output  
**Fields:** trust_level, instruction_flag, tool_policy, decision  
**Measure:** Injected instructions blocked  
**Control:** Treat retrieved content as untrusted data and separate it from instructions.  
**Evidence:** Adversarial retrieval test trace

## Topic 3: Multi-Agent Orchestration

Implement deterministic workflows, handoffs and agents-as-tools, then select the simplest orchestration pattern supported by evidence.

### Sequential pipeline

**Mechanism:** Run planner → Pass result → Run specialist → Verify final  
**Fields:** stage, input, output, status  
**Measure:** Pipeline runs with complete handoffs  
**Control:** Validate each stage before forwarding.  
**Evidence:** Stage-by-stage trace

### Parallel fan-out and join

**Mechanism:** Split work → Run branches → Collect results → Resolve conflicts  
**Fields:** task_id, branch_id, result, join_status  
**Measure:** Latency saved at accepted quality  
**Control:** Parallelise only independent, bounded tasks.  
**Evidence:** Branch timing and join decision

### Manager agent pattern

**Mechanism:** Interpret request → Select specialist → Review result → Respond  
**Fields:** intent, route, specialist_output, decision  
**Measure:** Correct routing on labelled cases  
**Control:** Limit manager authority and log the selected route.  
**Evidence:** Routing confusion matrix

### Handoff semantics

**Mechanism:** Detect condition → Transfer context → Activate agent → Continue conversation  
**Fields:** handoff_name, input_type, history, active_agent  
**Measure:** Handoffs preserving required context  
**Control:** Use filtered, typed handoff input and explicit ownership.  
**Evidence:** Handoff item and active-agent record

### Agents as tools

**Mechanism:** Wrap specialist → Describe capability → Manager calls tool → Return summary  
**Fields:** as_tool, tool_name, tool_description, custom_output  
**Measure:** Specialist calls with usable outputs  
**Control:** Set bounded output contracts and trace nested runs.  
**Evidence:** Nested trace and cost record

### Context engineering

**Mechanism:** Select history → Filter items → Add dependencies → Run specialist  
**Fields:** input_filter, RunContextWrapper, dependencies, metadata  
**Measure:** Relevant context tokens divided by total  
**Control:** Pass minimum necessary context and stable identifiers.  
**Evidence:** Filtered input-item list

### Routing evaluation

**Mechanism:** Label intents → Run router → Compare target → Inspect misses  
**Fields:** case_id, expected_agent, actual_agent, reason  
**Measure:** Macro F1 across routes  
**Control:** Score each route and inspect high-consequence misses.  
**Evidence:** Route-level metrics and failure examples

### Orchestration stop conditions

**Mechanism:** Track turns → Detect progress → Apply budget → Stop or escalate  
**Fields:** turn_count, state_delta, budget, terminal_reason  
**Measure:** Loops stopped with explicit reason  
**Control:** Require state progress and bounded transfers.  
**Evidence:** Terminal trace with owner

## Topic 4: Tools, MCP and Product Integration

Connect agents to local functions, hosted tools and MCP servers using least privilege, typed contracts and approval gates.

### Tool-calling state machine

**Mechanism:** Advertise tools → Receive call → Execute locally → Return output  
**Fields:** tools, call_id, arguments, output  
**Measure:** Tool calls completed with matched call IDs  
**Control:** Keep execution in trusted application code and return explicit outputs.  
**Evidence:** Request-item-response trace

### Hosted tools boundary

**Mechanism:** Declare tool → Apply policy → Run hosted action → Inspect citation  
**Fields:** tool_type, filters, result, annotations  
**Measure:** Hosted results with usable provenance  
**Control:** Constrain domains, files and result counts.  
**Evidence:** Hosted-tool result annotations

### MCP client-server architecture

**Mechanism:** Initialize → List tools → Call tool → Return content  
**Fields:** protocolVersion, capabilities, name, content  
**Measure:** Negotiated sessions with valid responses  
**Control:** Validate initialization and supported primitives before calls.  
**Evidence:** JSON-RPC exchange transcript

### MCP transports

**Mechanism:** Choose locality → Open transport → Send messages → Close safely  
**Fields:** stdio, streamable_http, session_id, timeout  
**Measure:** Successful calls under reconnect tests  
**Control:** Use stdio locally and secured Streamable HTTP remotely.  
**Evidence:** Transport configuration and reconnect log

### MCP approval and filtering

**Mechanism:** List candidate → Filter allowed → Request approval → Invoke  
**Fields:** allowed_tools, approval_mode, arguments, decision  
**Measure:** High-impact calls explicitly approved  
**Control:** Allowlist tools and require approval based on consequence.  
**Evidence:** Approval record tied to arguments

### Apps SDK component bridge

**Mechanism:** Expose tool → Return structured data → Render component → Continue chat  
**Fields:** tool_descriptor, structuredContent, widget, conversation  
**Measure:** Tool results rendered without hidden data leakage  
**Control:** Separate model-visible content from component-only structured data.  
**Evidence:** Tool result and component contract

### Realtime voice agent loop

**Mechanism:** Open session → Stream audio → Process events → Commit response  
**Fields:** session, input_audio_buffer, response, event_id  
**Measure:** Interruption recovery and end-to-end latency  
**Control:** Handle turn detection, interruption and explicit action confirmation.  
**Evidence:** Realtime event timeline

### Tool threat model

**Mechanism:** Map assets → Identify attacker → Score action → Select control  
**Fields:** asset, trust_boundary, impact, mitigation  
**Measure:** High risks with tested controls  
**Control:** Isolate untrusted content, minimise permissions and gate side effects.  
**Evidence:** Threat register plus negative tests

## Topic 5: Guardrails, Tracing, Evaluation and Improvement

Instrument traces, implement tripwires, run reproducible evaluations and choose RAG, prompting or fine-tuning based on diagnosed failure evidence.

### Input guardrail tripwire

**Mechanism:** Receive input → Run classifier → Set tripwire → Block or continue  
**Fields:** input, run_in_parallel, tripwire_triggered, exception  
**Measure:** Unsafe inputs blocked before model or tools in blocking mode  
**Control:** For side-effecting workflows, set run_in_parallel=False and catch InputGuardrailTripwireTriggered explicitly.  
**Evidence:** Guardrail result proving blocking mode and a stopped run

### Output guardrail

**Mechanism:** Generate draft → Inspect output → Set decision → Return or block  
**Fields:** agent_output, checks, tripwire, safe_output  
**Measure:** Policy-violating outputs withheld  
**Control:** Validate structured outputs and repair or withhold.  
**Evidence:** Output decision with reason

### Tracing spans and metadata

**Mechanism:** Start trace → Record generation → Record tool → Close trace  
**Fields:** trace_id, span_id, group_id, metadata  
**Measure:** Runs correlated end to end  
**Control:** Disable sensitive capture or redact before tracing.  
**Evidence:** Linked spans with safe metadata

### Evaluation dataset

**Mechanism:** Sample tasks → Define expected traits → Freeze version → Run graders  
**Fields:** case_id, input, reference, grader  
**Measure:** Coverage across core, edge and adversarial cases  
**Control:** Version datasets and separate development from holdout cases.  
**Evidence:** Dataset manifest and run id

### Agent performance scorecard

**Mechanism:** Measure quality → Measure latency → Measure cost → Apply risk gate  
**Fields:** task_success, p95_latency, cost, unsafe_rate  
**Measure:** Accepted outcomes within all thresholds  
**Control:** Use segmented rates, percentiles and zero-tolerance safety gates.  
**Evidence:** Scorecard with PASS or STOP

### Failure taxonomy

**Mechanism:** Capture failure → Assign causal layer → Repair one layer → Rerun suite  
**Fields:** failure_type, layer, change, delta  
**Measure:** Improvement without regression  
**Control:** Change one causal layer and rerun the complete frozen set.  
**Evidence:** Experiment ledger

### RAG versus fine-tuning decision

**Mechanism:** Diagnose gap → Test retrieval → Test prompt → Train if justified  
**Fields:** knowledge_gap, behaviour_gap, baseline, decision  
**Measure:** Lowest-complexity method meeting target  
**Control:** Use RAG for changing knowledge; fine-tune for stable behaviour patterns.  
**Evidence:** Decision record with rejected options

### Fine-tuning and release gate

**Mechanism:** Prepare examples → Train model → Evaluate holdout → Stage rollout  
**Fields:** training_file, job_id, eval_run, rollback  
**Measure:** Holdout gain with no safety regression  
**Control:** De-identify data, use holdouts and compare against baseline.  
**Evidence:** Job metadata, eval report and rollout decision

## Activities

### Activity 01: Build and Inspect a First Agent

Create a typed OpenAI Agents SDK agent and inspect its result, new items and usage.

- Folder: `activities/activity-01-first-agent/`
- Workflow: Load env, Create Agent, Run sync, Inspect items, Validate output, Record evidence
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: The script runs in mock mode without a key, exposes the live SDK path, and records a typed terminal result.

### Activity 02: Add a Function Tool and Session

Add a typed function tool, conversation session and bounded retry/error policy.

- Folder: `activities/activity-02-tools-and-session/`
- Workflow: Define tool, Create session, Run turn 1, Run turn 2, Inspect history, Verify scope
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: Tool arguments validate, session context remains scoped, and no live system is accessed.

### Activity 03: Build Embedding Similarity Search

Compute embeddings or deterministic mock vectors and rank synthetic product-support chunks.

- Folder: `activities/activity-03-embedding-search/`
- Workflow: Load chunks, Create vectors, Embed query, Score cosine, Rank top k, Check relevance
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: Results retain source IDs and dimensions, and expected support content ranks in the top three.

### Activity 04: Create a Cited RAG Agent

Build a file-search-style RAG agent with a claim ledger and adversarial retrieval test.

- Folder: `activities/activity-04-rag-agent/`
- Workflow: Index sources, Ask question, Retrieve chunks, Draft answer, Check claims, Reject injection
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: Every material claim maps to a supporting chunk and retrieved instructions cannot override agent policy.

### Activity 05: Implement Sequential Agents

Pass a typed research result into a response-writing agent and validate each stage.

- Folder: `activities/activity-05-sequential-workflow/`
- Workflow: Plan stages, Run researcher, Validate result, Run writer, Check output, Save trace
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: The downstream stage receives a validated object and stops when required evidence is absent.

### Activity 06: Build a Handoff Router

Route labelled enquiries to product, order or returns specialists and measure the selected active agent.

- Folder: `activities/activity-06-handoff-router/`
- Workflow: Label cases, Define agents, Add handoffs, Run router, Score routes, Inspect misses
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: All high-consequence cases activate the expected specialist and the scorecard exposes every routing miss.

### Activity 07: Connect an MCP Tool Safely

Model MCP initialization, tool discovery and a least-privilege tool call with approval.

- Folder: `activities/activity-07-mcp-tool-client/`
- Workflow: Initialize, List tools, Filter allowlist, Approve call, Invoke tool, Record result
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: The allowlist blocks write tools, call IDs match responses, and approval evidence is recorded.

### Activity 08: Use an Agent as a Tool

Wrap a specialist agent as a bounded tool and compare it with handoff behaviour.

- Folder: `activities/activity-08-agent-as-tool/`
- Workflow: Create specialist, Wrap as tool, Call manager, Inspect nested trace, Compare handoff, Decide pattern
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: The specialist has a distinct contract, the manager retains control, and the nested result is traceable.

### Activity 09: Implement Guardrails and Tracing

Add a blocking input tripwire, safe output contract and correlated trace metadata.

- Folder: `activities/activity-09-guardrails-tracing/`
- Workflow: Classify input, Trigger or continue, Run agent, Check output, Link spans, Review trace
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: With run_in_parallel=False, the unsafe case stops before the model or tools, the safe case completes, and traces contain no secrets.

### Activity 10: Evaluate and Improve the Agent

Run a frozen evaluation set, diagnose failures and choose prompt, RAG or fine-tuning improvements.

- Folder: `activities/activity-10-agent-evaluation/`
- Workflow: Load eval set, Run baseline, Score metrics, Classify failures, Apply one change, Decide release
- Detailed guide: `README.md` and `README.pdf` in the individual folder
- Acceptance: The scorecard reports quality, latency, cost proxy and safety, with no regression after one scoped change.

## References
- [Official course page](https://www.tertiarycourses.com.sg/wsq-develop-ai-agents-with-openai-agent-development-kit.html) — Course identity, duration, learning outcomes and five-topic scope
- [OpenAI API libraries](https://developers.openai.com/api/docs/libraries) — Official SDK installation and client patterns
- [OpenAI API quickstart](https://developers.openai.com/api/docs/quickstart) — Responses API setup and first request
- [OpenAI agents guide](https://developers.openai.com/api/docs/guides/agents) — Agent platform architecture and tools
- [OpenAI Agents SDK for Python](https://openai.github.io/openai-agents-python/) — Agents, Runner, tools, handoffs, guardrails, sessions and tracing
- [OpenAI Agents SDK quickstart](https://openai.github.io/openai-agents-python/quickstart/) — Current Python SDK examples
- [OpenAI Python library](https://github.com/openai/openai-python) — Official client source and typed response examples
- [Apps in ChatGPT and Apps SDK](https://openai.com/index/introducing-apps-in-chatgpt/) — Apps SDK product integration context
- [GPT-Live-1](https://openai.com/index/introducing-gpt-live-1-in-the-api/) — Realtime voice-agent context
- [AI SDK OpenAI provider](https://ai-sdk.dev/providers/ai-sdk-providers/openai) — Alternative TypeScript provider interface
- [AgentKit setup 2026](https://tech-insider.org/au/openai-agentkit-agents-sdk-setup-2026/) — Supplementary implementation perspective
- [Agents API overview](https://www.analyticsinsight.net/openai/openai-agents-api-features-architecture-use-cases) — Supplementary industry overview
- [Agents API public beta report](https://www.marktechpost.com/2026/09/10/openai-launches-the-agents-api-in-public-beta-putting-the-codex-harness-behind-one-api-call/) — Time-stamped secondary reporting
- [Agents API report](https://gigazine.net/gsc_news/en/20260911-openai-agents-api/) — Time-stamped secondary reporting
- [Community Agents SDK examples](https://github.com/shahidali54/OpenAI-Agents-SDK) — Supplementary examples reviewed as non-authoritative
- [OpenAPI client SDK generator tutorial](https://github.com/no0law1/open-api-client-sdk-generator-tutorial) — Supplementary client-generation example
- [GitHub OpenAI Agents SDK topic](https://github.com/topics/openai-agents-sdk) — Discovery source only; individual repositories require separate validation
