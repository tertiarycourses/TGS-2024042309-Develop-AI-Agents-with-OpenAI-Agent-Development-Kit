// Lab 1F · the same agent as Lab 1E, with Agent and Runner. agent.py in the browser:
//   an Agent holds the model, the instructions and the two tools; Runner.run_sync runs Lab 1E's loop for you.
// runAgent in assets/engine.js is the browser version of Runner.run: call, check, run the tools, append, repeat, stop at max_turns.

const INSTRUCTIONS = "Answer the question and name the sources you used. Check facts with your tools: pick the tool whose description fits.";   // the same in loop.py (Lab 1E) and agent.py
const MERLION = "Look up the Merlion on Wikipedia, then search the web for where the original statue stands today. Two sentences.";
const MAX_TURNS = 10;

export default {
  loop: "full",
  codeCaption: "agent.py: the lines under Runner.run_sync are what Runner does inside; the one running now lights up",
  code: [
    ["", "from agents import Agent, Runner, function_tool"],
    ["", ""],
    ["tool", "@function_tool                  # writes the schema for you, from the type hints and the docstring"],
    ["tool", "def web_search(query: str) -> str:"],
    ["tool", "    \"\"\"Search the web for current information. Use it for news, prices and anything recent.\"\"\""],
    ["tool", "    return tools.web_search(query)"],
    ["", ""],
    ["tool", "@function_tool"],
    ["tool", "def wikipedia_summary(topic: str) -> str:"],
    ["tool", "    \"\"\"Get the summary of one Wikipedia page. Use it for background facts about a person, place or thing.\"\"\""],
    ["tool", "    return tools.wikipedia_summary(topic)"],
    ["", ""],
    ["", "agent = Agent("],
    ["", "    name=\"Researcher\","],
    ["", "    model=\"gpt-6-luna\","],
    ["", "    instructions=INSTRUCTIONS,"],
    ["", "    tools=[web_search, wikipedia_summary],"],
    ["", ")"],
    ["", ""],
    ["", "question = input(\"You: \")"],
    ["start", "result = Runner.run_sync(agent, question, max_turns=10)    # loop.py's whole while loop"],
    ["call", "#   Runner: call gpt-6-luna with the instructions, tool schemas and items"],
    ["check", "#   Runner: any function_call in the output?"],
    ["tool", "#   Runner: run the @function_tool it asked for"],
    ["append", "#   Runner: append function_call_output, go round again"],
    ["stop", "print(result.final_output)      # no function_call: the answer"],
  ],
  ask: {
    label: "Your question (what you type after You:)",
    presets: [
      { key: "merlion", label: "Two tools, one after the other", value: MERLION },
      { key: "one", label: "One tool", value: "Use Wikipedia to tell me in one sentence what a merlion is." },
      { key: "none", label: "No tool at all", value: "What is 12 times 12? Reply with the number only." },
    ],
  },
  scene: {
    title: "The Merlion question again: same answer, and Runner runs the loop",
    caption: "Your code makes one call, Runner.run_sync. Each function_call lights the tool Runner ran for it; a message with no function_call ends the run.",
    lanes: [
      { key: "runner", label: "agent.py", sub: "Agent + Runner.run_sync", stages: [
        { id: "q", icon: "❓", t: "The question", s: "Runner.run_sync(agent, question)" },
        { id: "m", icon: "🤖", t: "gpt-6-luna decides", s: "function_call (Runner goes round) or a message", model: true },
        { id: "wiki", icon: "📚", t: "wikipedia_summary", s: "@function_tool", tools: ["wikipedia_summary"] },
        { id: "web", icon: "🔎", t: "web_search", s: "@function_tool", tools: ["web_search"] },
        { id: "end", icon: "🏁", t: "result.final_output", s: "no function_call: Runner stops", out: true } ] },
    ],
  },
  after: `<h4>Same answer, so why use Agent?</h4>
    <table class="cmpt"><tr><th>loop.py: you write it</th><th>agent.py: Agent + Runner</th></tr>
      <tr><td><code>while True</code> … <code>if not calls: break</code></td><td><code>Runner.run_sync(agent, question)</code></td></tr>
      <tr><td><code>items</code>, <code>function_call_output</code> and the matching <code>call_id</code></td><td>kept for you, every turn</td></tr>
      <tr><td>a JSON schema per tool, by hand, in tools.py</td><td><code>@function_tool</code> builds it from the type hints and the docstring</td></tr>
      <tr><td><code>FUNCTIONS[call.name](**json.loads(call.arguments))</code></td><td>Runner finds and calls the right function</td></tr>
      <tr><td>no brake at all</td><td><code>max_turns</code> (default 10), then MaxTurnsExceeded</td></tr>
      <tr><td><code>tool_choice="required"</code> would loop forever</td><td>Runner resets it to auto after a tool call, so the run ends</td></tr>
      <tr><td>your own print lines</td><td>tracing: every run appears under Traces in the OpenAI dashboard</td></tr>
      <tr><td>The answer: <code>response.output_text</code></td><td><code>result.final_output</code>, and every step in <code>result.new_items</code></td></tr></table>
    <p><b>loop.py is how an agent works; Agent is what you build with.</b> Every lab after this one builds on Agent and Runner: Luma in Lab 1G, RAG in Topic 2, guardrails in Topic 3, MCP servers in Topic 4 and agent teams in Topic 5.</p>`,

  async run(s, E) {
    const question = s.question || MERLION;
    const tools = E.webTools(s);                           // web_search -> Firecrawl, wikipedia_summary -> Wikipedia (both real)
    s.log("$ uv run agent.py", "note"); s.log(`You: ${question}`, "note");
    s.show("q", "Runner.run_sync(agent, question)", "done");
    await s.step("start");

    // Runner.run_sync(agent, question, max_turns=10): the browser version of the same loop
    const res = await E.runAgent(s, { instructions: INSTRUCTIONS, input: question, tools, maxTurns: MAX_TURNS });

    const ran = res.calls.map((c) => c.name);
    s.show("m", `${s.trace.length} call${s.trace.length > 1 ? "s" : ""} · ${ran.join(" → ") || "no tools"}`, "done");
    if (!ran.includes("wikipedia_summary")) s.show("wiki", "not needed", "done");
    if (!ran.includes("web_search")) s.show("web", "not needed", "done");
    const ended = res.ended === "message";
    s.show("end", ended ? E.short(res.text, 50) : "turn cap reached", ended && res.text ? "good" : "bad");
    const items = res.items || [];
    const w = ran.indexOf("wikipedia_summary"), web = ran.indexOf("web_search");
    return {
      final: res.text,
      checks: [
        E.check("Runner stopped on an output with no function_call", ended),
        E.check("Every function_call got a function_call_output with the same call_id (Runner did it, not your code)", items.filter((i) => i.type === "function_call").every((c) => items.some((o) => o.type === "function_call_output" && o.call_id === c.call_id))),
        E.check(`The run finished within max_turns (${MAX_TURNS})`, s.trace.length <= MAX_TURNS && res.ended !== "max_turns"),
        ...(s.case === "merlion" ? [E.check("Merlion: wikipedia_summary ran first, then web_search, as in Lab 1E", w > -1 && web > w)] : []),
        E.check("The answer came back as result.final_output", !!res.text),
      ],
    };
  },
};
