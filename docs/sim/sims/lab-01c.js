// Lab 1C · one tool, one round. ask_web.py in the browser: call 1 -> run web_search (a real Firecrawl search) ->
// append function_call_output with the same call_id -> call 2. Case 2 asks a question that needs a second search:
// ask_web.py has no loop, so if call 2 asks again, nothing answers it.
import { oneRound } from "./shared/round.js";

const CASE_1 = "Search the web and tell me in one sentence what Firecrawl is.";
const CASE_2 = "Search the web for the latest release of the openai-agents Python package, then search again for what changed in that release. Two sentences.";

export default {
  loop: "round",
  labels: { tool: "web_search → Firecrawl" },
  codeCaption: "ask_web.py, with the line executing now highlighted",
  code: [
    ["start", "question = input(\"You: \")             # type your question and press Enter"],
    ["start", "items = [{\"role\": \"user\", \"content\": question}]"],
    ["call", "first = client.responses.create(model=\"gpt-6-luna\", tools=[SEARCH_SCHEMA], input=items)"],
    ["check", "items += first.output                 # keep whatever the model returned"],
    ["", ""],
    ["check", "for item in first.output:"],
    ["check", "    if item.type == \"function_call\":  # the model asked for the tool"],
    ["tool", "        query = json.loads(item.arguments)[\"query\"]"],
    ["tool", "        result = web_search(query)     # our code runs it"],
    ["append", "        items.append({\"type\": \"function_call_output\","],
    ["append", "                      \"call_id\": item.call_id, \"output\": result})"],
    ["", ""],
    ["call", "second = client.responses.create(model=\"gpt-6-luna\", tools=[SEARCH_SCHEMA], input=items)"],
    ["stop", "print(second.output_text)             # whatever came back: there is no third call"],
    ["stuck", "# (if second.output holds another function_call, nothing runs it)"],
  ],
  diagramCaption: "Call 1 goes up, round once through the tool, then call 2. If call 2 holds another <b>function_call</b>, the red box lights: ask_web.py has no code for a third call.",
  scene: {
    title: "Two questions, one round each",
    caption: "Case 1 needs one search. Case 2 needs two, one after the other.",
    lanes: [
      { key: "c1", label: "Case 1", sub: "one search is enough", on: /Case 1/, stages: [
        { id: "q1", icon: "❓", t: "What is Firecrawl?", s: "one sentence, from the web" },
        { id: "m1", icon: "🤖", t: "gpt-6-luna", s: "call 1 asks, call 2 answers", model: true },
        { id: "s1", icon: "🔎", t: "web_search", s: "a real Firecrawl search", tools: ["web_search"] },
        { id: "a1", icon: "💬", t: "The answer", s: "want: text, after 2 calls", out: true } ] },
      { key: "c2", label: "Case 2", sub: "needs a second search", on: /Case 2/, stages: [
        { id: "q2", icon: "❓", t: "Latest release, then what changed", s: "the 2nd search needs the 1st's result" },
        { id: "m2", icon: "🤖", t: "gpt-6-luna", s: "may ask again in call 2", model: true },
        { id: "s2", icon: "🔎", t: "web_search", s: "runs once only", tools: ["web_search"] },
        { id: "a2", icon: "🧱", t: "What prints", s: "text, or nothing", out: true, diff: true } ] },
    ],
  },

  async run(s, E) {
    const tools = { web_search: E.webTools(s).web_search };   // the schema from web_tools.py + a real Firecrawl call

    s.log("== Case 1: one search is enough", "note");
    s.log("$ uv run ask_web.py", "note"); s.log(`You: ${CASE_1}`, "note");
    s.show("q1", "asked", "done");
    const r1 = await oneRound(s, E, CASE_1, tools);
    s.show("s1", r1.ran.length ? `query: ${E.short(r1.ran[0].args.query, 40)}` : "no search asked for", r1.ran.length ? "done" : "bad");
    s.show("a1", r1.text ? E.short(r1.text, 60) : "nothing printed", r1.text && !r1.calls2.length ? "good" : "bad");
    await s.pause({ title: "Case 1 finished", outcome: r1.calls2.length ? "Even case 1 wanted a second search this time. Read the live output." : `Two calls, ${r1.ran.length} search. The answer: "${E.short(r1.text, 160)}"`, next: "Case 2: a question that needs a second search" });

    s.log("== Case 2: a question that needs a second search", "note");
    s.log("$ uv run ask_web.py", "note"); s.log(`You: ${CASE_2}`, "note");
    s.show("q2", "asked", "done");
    const r2 = await oneRound(s, E, CASE_2, tools);
    const stuck = r2.calls2.length > 0;
    s.show("s2", `${r2.ran.length} search${r2.ran.length === 1 ? "" : "es"} run`, "done");
    s.show("a2", stuck ? `stuck: call 2 asked for ${r2.calls2[0].name} again` : "answered in one round this time", stuck ? "bad" : "good");

    return {
      final: `Case 1: ${r1.text || "(nothing)"}\n\nCase 2: ${r2.text || "(nothing printed: call 2 asked for another search, and ask_web.py has no third call)"}`,
      compare: { cols: [
        { title: "Case 1: one search", short: "Case 1", tone: r1.text && !r1.calls2.length ? "fix" : "trap", verdict: r1.text ? "Answered after one round." : "No answer.", said: r1.text },
        { title: "Case 2: two searches needed", short: "Case 2", tone: stuck ? "trap" : "fix", verdict: stuck ? "Call 2 asked for another search. The script ended with it unanswered." : "The model fitted both searches into call 1, or answered from one. Run it again: it often asks twice.", said: r2.text } ],
        rows: [["Searches run", String(r1.ran.length), String(r2.ran.length)], ["function_call in call 2", r1.calls2.length ? { v: "yes", tone: "bad" } : { v: "no", tone: "good" }, stuck ? { v: "yes: nothing ran it", tone: "bad" } : { v: "no", tone: "good" }]],
        note: "One round is enough only when one round is all the model needs. Lab 1E puts the round in a loop." },
      checks: [
        E.check("Case 1: call 1 returned a function_call for web_search, not an answer", r1.calls1.some((c) => c.name === "web_search")),
        E.check("Case 1: the result went back as function_call_output with the same call_id", s.requests[1]?.input.some((i) => i.type === "function_call_output" && i.call_id === r1.calls1[0]?.call_id)),
        E.check("Case 1: call 2 answered with text and no function_call", !!r1.text && !r1.calls2.length),
        E.check("Each case made exactly two model calls: one round, no loop", s.requests.length === 4),
      ],
    };
  },
};
