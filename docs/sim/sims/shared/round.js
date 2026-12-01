// One round of tool calling per question, exactly as ask_llm.py (Lab 1C) and ask_two.py (Lab 1D) do it:
//   history + question -> call 1 (system prompt, tools, tool_choice) -> if it asked for tools: run every function_call,
//   append each function_call_output, call 2 (system prompt, no tools) -> the answer goes into history.
// With tool_choice "auto" (both labs) the model decides; when call 1 answers directly there is no call 2.

export async function oneRound(s, E, question, tools, opts = {}) {
  const TOOLS = Object.entries(tools).map(([name, t]) => ({ type: "function", name, description: t.description, parameters: t.parameters }));
  const history = opts.history || [];                      // the conversation so far (Lab 1B's list)
  const instructions = opts.instructions;                  // the system prompt
  const toolChoice = opts.toolChoice || "auto";            // tool_choice="auto"
  history.push({ role: "user", content: question });       // history.append({"role": "user", ...})
  const items = [...history];                              // items = history.copy()
  const ran = [];

  // Call 1: the conversation, the tool schemas, and tool_choice "required".
  await s.step("start");
  s.log(`Call 1: POST /v1/responses · ${items.length} item${items.length > 1 ? "s" : ""} · tools: ${TOOLS.map((t) => t.name).join(", ")} · tool_choice: "${toolChoice}"`, "turn");
  await s.step("call");
  const first = await E.callModel(s, { instructions, tools: TOOLS, tool_choice: toolChoice, input: [...items] });
  items.push(...first.output);                             // items.extend(first.output)
  const calls1 = E.functionCalls(first);
  await s.step("check");
  s.trace.push({ turn: 1, calls: calls1.map((c) => ({ name: c.name, args: JSON.parse(c.arguments), call_id: c.call_id })), text: E.outputText(first), status: first.status, items: items.length, usage: first.usage });
  s.log(calls1.length ? `  ${calls1.length} function_call${calls1.length > 1 ? "s" : ""}: the model asks, your code runs` : (toolChoice === "required" ? "  no function_call (tool_choice should have forced one)" : "  no function_call: the model answered directly"), "stop");

  for (const [i, item] of calls1.entries()) {               // for item in first.output: if item.type == "function_call"
    const args = JSON.parse(item.arguments);
    s.log(`  ${item.name === "web_search" && Object.keys(tools).length === 1 ? "Search: " + args.query : `Tool: ${item.name} ${JSON.stringify(args)}`}`, "call");
    await s.step("tool");
    const result = await tools[item.name].run(args);       // result = FUNCTIONS[item.name](**arguments)
    s.log(`  <- result: ${E.short(result, 150)}`, "result");
    s.trace.at(-1).calls[i].result = result;
    s.agent({ event: "tool", name: item.name, input: args, result });
    ran.push({ name: item.name, args, result });
    items.push({ type: "function_call_output", call_id: item.call_id, output: result });   // the same call_id
  }
  if (!calls1.length) {                                    // else: reply = first.output_text
    const text = E.outputText(first);
    await s.step("stop");
    s.log(`  Assistant: ${E.short(text, 400)}`, "reply");
    history.push({ role: "assistant", content: text });
    return { first, second: null, ran, calls1, calls2: [], text, history };
  }
  await s.step("append");

  // Call 2: the system prompt and everything so far, with no tools: it can only answer.
  s.log(`Call 2: POST /v1/responses · ${items.length} items · no tools`, "turn");
  await s.step("call");
  const second = await E.callModel(s, { instructions, input: [...items] });
  const calls2 = E.functionCalls(second);
  await s.step("check");
  s.trace.push({ turn: 2, calls: [], text: E.outputText(second), status: second.status, items: items.length + second.output.length, usage: second.usage });
  const text = E.outputText(second);
  await s.step("stop");
  s.log(`  Assistant: ${E.short(text, 400)}`, "reply");
  history.push({ role: "assistant", content: text });     // history.append({"role": "assistant", ...})
  return { first, second, ran, calls1, calls2, text, history };
}
