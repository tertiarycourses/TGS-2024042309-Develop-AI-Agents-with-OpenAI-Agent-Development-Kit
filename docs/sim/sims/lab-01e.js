// Lab 1E · the agentic loop by hand. loop.py in the browser, written out in full so you can read every step:
//   while True: call the model -> keep its output -> no function_call? stop -> else run each tool, append, go again.
// (From Lab 1F on, Runner.run runs this loop; in the browser that is runAgent in assets/engine.js.)

const INSTRUCTIONS = "Answer the question and name the sources you used. Check facts with your tools: pick the tool whose description fits.";   // the same in loop.py (Lab 1E) and agent.py (Lab 1F)
const MERLION = "Look up the Merlion on Wikipedia, then search the web for where the original statue stands today. Two sentences.";

export default {
  loop: "full",
  code: "loop.py",                                        // the hand-written listing in assets/ui.js (LOOP_PY)
  codeCaption: "loop.py, with the line executing now highlighted",
  ask: {
    label: "Your question (what you type after You:)",
    presets: [
      { key: "merlion", label: "Two tools, one after the other", value: MERLION },
      { key: "one", label: "One tool", value: "Use Wikipedia to tell me in one sentence what a merlion is." },
      { key: "none", label: "No tool at all", value: "What is 12 times 12? Reply with the number only." },
    ],
  },
  scene: {
    title: "The Merlion question: two tools, and no code of yours picks the order",
    caption: "Each function_call lights the tool it asked for; a message with no function_call ends the loop.",
    lanes: [
      { key: "loop", label: "loop.py", sub: "while True", stages: [
        { id: "q", icon: "❓", t: "The question", s: "1 item in the list" },
        { id: "m", icon: "🤖", t: "gpt-6-luna decides", s: "function_call (go round) or a message", model: true },
        { id: "wiki", icon: "📚", t: "wikipedia_summary", s: "background facts", tools: ["wikipedia_summary"] },
        { id: "web", icon: "🔎", t: "web_search", s: "anything recent", tools: ["web_search"] },
        { id: "end", icon: "🏁", t: "The answer", s: "no function_call: break", out: true } ] },
    ],
  },
  after: `<h4>Next: Lab 1F hands this loop to Agent and Runner</h4>
    <p>You wrote the loop once, so you know what is inside it. In Lab 1F the same model, instructions and tools go into an <code>Agent</code>, and one line, <code>Runner.run_sync(agent, question)</code>, runs this whole <code>while True</code> loop for you, with a brake (<code>max_turns</code>). That is how the OpenAI Agents SDK is meant to be used, and every lab after this one builds on it.</p>`,

  async run(s, E) {
    const question = s.question || MERLION;
    const FUNCTIONS = E.webTools(s);                       // web_search -> Firecrawl, wikipedia_summary -> Wikipedia (both real)
    const TOOLS = Object.entries(FUNCTIONS).map(([name, t]) => ({ type: "function", name, description: t.description, parameters: t.parameters }));
    s.log("$ uv run loop.py", "note"); s.log(`You: ${question}`, "note");
    s.show("q", "1 item in the list", "done");

    const items = [{ role: "user", content: question }];
    const ran = [];
    const counts = [];
    let response = null;
    await s.step("start");
    for (let turn = 1; turn <= 10; turn++) {               // loop.py says while True; we stop at 10, like Runner.run's max_turns
      await s.step("call");
      response = await E.callModel(s, { instructions: INSTRUCTIONS, tools: TOOLS, input: [...items] });
      items.push(...response.output);                      // items += response.output: keep the model's turn
      const calls = E.functionCalls(response);             // [item for item in response.output if item.type == "function_call"]
      await s.step("check");
      counts.push(items.length);
      s.log(`${items.length} items so far, ${calls.length} tool call(s)`, "turn");
      s.trace.push({ turn, calls: calls.map((c) => ({ name: c.name, args: JSON.parse(c.arguments), call_id: c.call_id })), text: E.outputText(response), status: response.status, cut: E.cutOff(response), items: items.length, usage: response.usage });
      if (!calls.length) {                                 // no tool call: this is the final answer
        await s.step("stop");
        break;
      }
      for (const call of calls) {                          // run every tool, report back under the same call_id
        const args = JSON.parse(call.arguments);
        s.log(`Tool: ${call.name} ${JSON.stringify(args)}`, "call");
        await s.step("tool");
        const result = await FUNCTIONS[call.name].run(args);
        s.log(`  <- ${E.short(result, 150)}`, "result");
        s.agent({ event: "tool", name: call.name, input: args, result });
        ran.push(call.name);
        items.push({ type: "function_call_output", call_id: call.call_id, output: result });
      }
      await s.step("append");
    }
    const text = E.outputText(response);
    s.log(text, "reply");

    s.show("m", `${s.trace.length} call${s.trace.length > 1 ? "s" : ""} · items: ${counts.join(" → ")}`, "done");
    if (!ran.includes("wikipedia_summary")) s.show("wiki", "not needed", "done");
    if (!ran.includes("web_search")) s.show("web", "not needed", "done");
    const ended = !E.functionCalls(response).length;
    s.show("end", ended ? E.short(text, 50) : "turn cap reached", ended && text ? "good" : "bad");
    const w = ran.indexOf("wikipedia_summary"), web = ran.indexOf("web_search");
    const merlion = s.case === "merlion";
    return {
      final: text,
      checks: [
        E.check("The loop stopped on an output with no function_call", ended),
        E.check("Every function_call got a function_call_output with the same call_id", items.filter((i) => i.type === "function_call").every((c) => items.some((o) => o.type === "function_call_output" && o.call_id === c.call_id))),
        E.check("The list grew on every call: nothing is ever dropped", counts.every((c, i) => i === 0 || c > counts[i - 1])),
        ...(merlion ? [E.check("Merlion: wikipedia_summary ran first, then web_search", w > -1 && web > w)] : []),
        E.check("The answer came back as text", !!text),
      ],
    };
  },
};
