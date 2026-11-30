// One round of tool calling, exactly as ask_web.py (Lab 1C) and ask_two.py (Lab 1D) do it:
//   call 1 -> run every function_call -> append each function_call_output -> call 2 -> print the text.
// There is no loop. If call 2 asks for another tool, nothing runs it.

export async function oneRound(s, E, question, tools) {
  const TOOLS = Object.entries(tools).map(([name, t]) => ({ type: "function", name, description: t.description, parameters: t.parameters }));
  const items = [{ role: "user", content: question }];
  const ran = [];

  // Call 1: the question and the tool schemas.
  await s.step("start");
  s.log(`Call 1: POST /v1/responses · ${items.length} item · tools: ${TOOLS.map((t) => t.name).join(", ")}`, "turn");
  await s.step("call");
  const first = await E.callModel(s, { tools: TOOLS, input: [...items] });
  items.push(...first.output);                              // items += first.output
  const calls1 = E.functionCalls(first);
  await s.step("check");
  s.trace.push({ turn: 1, calls: calls1.map((c) => ({ name: c.name, args: JSON.parse(c.arguments), call_id: c.call_id })), text: E.outputText(first), status: first.status, items: items.length, usage: first.usage });
  s.log(calls1.length ? `  ${calls1.length} function_call${calls1.length > 1 ? "s" : ""}: the model asks, your code runs` : "  no function_call: the model answered without the tool", "stop");

  for (const [i, item] of calls1.entries()) {                // for item in first.output: if item.type == "function_call"
    const args = JSON.parse(item.arguments);
    s.log(`  tool: ${item.name} ${JSON.stringify(args)}`, "call");
    await s.step("tool");
    const result = await tools[item.name].run(args);        // result = FUNCTIONS[item.name](**arguments)
    s.log(`  <- result: ${E.short(result, 150)}`, "result");
    s.trace.at(-1).calls[i].result = result;
    s.agent({ event: "tool", name: item.name, input: args, result });
    ran.push({ name: item.name, args, result });
    items.push({ type: "function_call_output", call_id: item.call_id, output: result });   // the same call_id
  }
  if (calls1.length) await s.step("append");

  // Call 2: the question, the model's request and your result. The last call this script makes.
  s.log(`Call 2: POST /v1/responses · ${items.length} items (question + function_call + function_call_output)`, "turn");
  await s.step("call");
  const second = await E.callModel(s, { tools: TOOLS, input: [...items] });
  const calls2 = E.functionCalls(second);
  await s.step("check");
  s.trace.push({ turn: 2, calls: calls2.map((c) => ({ name: c.name, args: JSON.parse(c.arguments), call_id: c.call_id })), text: E.outputText(second), status: second.status, items: items.length + second.output.length, usage: second.usage });
  const text = E.outputText(second);
  if (calls2.length) {
    await s.step("stuck");
    s.log(`  call 2 asked for ${calls2.map((c) => `${c.name}(${c.arguments})`).join(", ")}: there is no call 3 in this script, so nothing runs it.`, "error");
    s.log(`  print(second.output_text) -> ${text ? E.short(text, 200) : "(an empty line)"}`, "reply");
  } else {
    await s.step("stop");
    s.log(`  no function_call -> the answer: ${E.short(text, 400)}`, "reply");
  }
  return { first, second, ran, calls1, calls2, text };
}
