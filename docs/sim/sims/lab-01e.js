// Lab 1E · the agentic loop. loop.py in the browser, written out in full so you can read every step:
//   while True: call the model -> keep its output -> no function_call? stop -> else run each tool, append, go again.
// (Lab 1F and the RAG labs use the same loop from assets/engine.js: runAgent.)

const INSTRUCTIONS = "Answer the question and name the sources you used. Check facts with your tools: pick the tool whose description fits.";   // the same in loop.py and agent_sdk.py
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
  after: `<h4>The same agent with Agent and Runner (agent_sdk.py)</h4>
    <p>Step 2 of the lab builds the same agent with the OpenAI Agents SDK: the same model, the same instructions, the same two tools. Ask it the Merlion question and you see the same two <code>Tool:</code> lines. The whole <code>while True</code> loop becomes one line.</p>
    <pre class="code">from agents import Agent, Runner, function_tool

import tools

@function_tool                      # writes the schema for you, from the type hints and the docstring
def web_search(query: str) -> str:
    """Search the web for current information. Use it for news, prices and anything recent."""
    print("Tool: web_search", {"query": query})
    return tools.web_search(query)

@function_tool
def wikipedia_summary(topic: str) -> str:
    """Get the summary of one Wikipedia page. Use it for background facts about a person, place or thing."""
    print("Tool: wikipedia_summary", {"topic": topic})
    return tools.wikipedia_summary(topic)

agent = Agent(name="Researcher", model="gpt-6-luna", instructions=INSTRUCTIONS,
              tools=[web_search, wikipedia_summary])

question = input("You: ")
result = Runner.run_sync(agent, question, max_turns=10)    # loop.py's whole while loop, plus a brake
print(result.final_output)</pre>
    <h4>Same answer, so why use Agent?</h4>
    <table class="cmpt"><tr><th>loop.py: you write it</th><th>agent_sdk.py: Agent + Runner</th></tr>
      <tr><td><code>while True</code> … <code>if not calls: break</code></td><td><code>Runner.run_sync(agent, question)</code>; the answer is <code>result.final_output</code></td></tr>
      <tr><td><code>items</code>, <code>function_call_output</code> and the matching <code>call_id</code></td><td>kept for you, every turn</td></tr>
      <tr><td>a JSON schema per tool, by hand, in tools.py</td><td><code>@function_tool</code> builds it from the type hints and the docstring</td></tr>
      <tr><td><code>FUNCTIONS[call.name](**json.loads(call.arguments))</code></td><td>Runner finds and calls the right function</td></tr>
      <tr><td>no brake at all</td><td><code>max_turns</code> (default 10), then MaxTurnsExceeded</td></tr>
      <tr><td><code>tool_choice="required"</code> would loop forever</td><td>Runner resets it to auto after a tool call, so the run ends</td></tr>
      <tr><td>your own print lines</td><td>tracing: every run appears under Traces in the OpenAI dashboard</td></tr></table>
    <p><b>loop.py is how an agent works; Agent is what you build with.</b> Guardrails (Topic 3), MCP servers (Topic 4) and hand-offs to other agents (Topic 5) all plug into the Agent object, so you never rewrite the loop.</p>`,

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
