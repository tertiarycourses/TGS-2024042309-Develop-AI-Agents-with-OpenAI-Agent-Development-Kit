// Lab 1E · the agentic loop. loop.py in the browser, written out in full so you can read every step:
//   while True: call the model -> keep its output -> no function_call? stop -> else run each tool, append, go again.
// (Lab 1F and the RAG labs use the same loop from assets/engine.js: runAgent.)

const MERLION = "Look up the Merlion on Wikipedia, then search the web for where the original statue stands today. Two sentences.";

export default {
  loop: "full",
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
  after: `<h4>Runner.run does the same loop for you</h4>
    <p>Step 2 of the lab replaces the whole <code>while True</code> with one line. Same tools, same model, same exit.</p>
    <pre class="code">from agents import Agent, Runner, function_tool

@function_tool
def web_search(query: str) -> str:
    """Search the web for current information. Use it for news, prices and anything recent."""
    return web_tools.web_search(query)

@function_tool
def wikipedia_summary(topic: str) -> str:
    """Get the summary of one Wikipedia page. Use it for background facts about a person, place or thing."""
    return web_tools.wikipedia_summary(topic)

agent = Agent(name="Researcher", model="gpt-6-luna",
              instructions="Answer the question. Use your tools when you need facts. Name the source you used.",
              tools=[web_search, wikipedia_summary])

question = input("You: ")
result = Runner.run_sync(agent, question)           # call the model, run the tools, repeat until done
print(result.final_output)</pre>
    <table class="cmpt"><tr><th>loop.py (what you just watched)</th><th>Runner.run</th></tr>
      <tr><td><code>client.responses.create(…, tools=TOOLS, input=items)</code></td><td>the same call, every turn</td></tr>
      <tr><td><code>if not calls: break</code></td><td>stops when the output has no function_call; the text is <code>result.final_output</code></td></tr>
      <tr><td><code>FUNCTIONS[call.name](**json.loads(call.arguments))</code></td><td>runs your <code>@function_tool</code>; the docstring is the description</td></tr>
      <tr><td><code>items.append({"type": "function_call_output", …})</code></td><td>done for you, same call_id</td></tr>
      <tr><td>no brake at all</td><td><code>max_turns</code> (default 10), then MaxTurnsExceeded</td></tr></table>`,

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
      response = await E.callModel(s, { tools: TOOLS, input: [...items] });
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
        s.log(`tool: ${call.name} ${JSON.stringify(args)}`, "call");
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
