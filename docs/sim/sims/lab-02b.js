// Lab 2B · RAG as a tool. ask_hr.py in the browser: an Agent with one @function_tool, search_policy, run by Runner.run.
// The model writes the query; your code searches the vector store (all-MiniLM-L6-v2 in your browser, collection hr_fixed);
// the three nearest chunks go back as a function_call_output; the model answers and names the chunk ids.
import { HR_POLICY, fixedChunks, fixedIds } from "./shared/hr_policy.js";
import { collection } from "./shared/chroma.js";

const INSTRUCTIONS = "Answer staff questions from the HR policy only. Name the chunk id you used. If the policy does not say, say so.";

export default {
  loop: "full",
  labels: { tool: "search_policy → vector store" },
  codeCaption: "ask_hr.py, with the line executing now highlighted",
  code: [
    ["", "collection = chromadb.PersistentClient(path=\"chroma_db\").get_collection(\"hr_fixed\")"],
    ["", ""],
    ["tool", "@function_tool"],
    ["tool", "def search_policy(query: str) -> str:"],
    ["tool", "    \"\"\"Search the company HR policy. Use it for any question about leave, claims, remote work or other staff rules.\"\"\""],
    ["tool", "    print(\"tool: search_policy\", query)                # the model wrote this query"],
    ["tool", "    results = collection.query(query_texts=[query], n_results=3)"],
    ["tool", "    found = [f\"[{chunk_id}] {document}\" for chunk_id, document in zip(...)]"],
    ["tool", "    return \"\\n\\n\".join(found)"],
    ["", ""],
    ["", "agent = Agent("],
    ["", "    name=\"HR assistant\","],
    ["", "    model=\"gpt-6-luna\","],
    ["", "    instructions=\"Answer staff questions from the HR policy only. Name the chunk id you used. ...\","],
    ["", "    tools=[search_policy],"],
    ["", ")"],
    ["", ""],
    ["start", "result = Runner.run_sync(agent, sys.argv[1], max_turns=10)    # Runner runs the loop"],
    ["call", "#   Runner: call gpt-6-luna with the instructions, the tool schema and items"],
    ["check", "#   Runner: any function_call in the output?"],
    ["tool", "#   Runner: run search_policy with the query the model wrote"],
    ["append", "#   Runner: append function_call_output (the 3 chunks), go round again"],
    ["stop", "print(result.final_output)      # no function_call: the answer"],
  ],
  ask: {
    label: "The staff member's question (sys.argv[1])",
    presets: [
      { key: "leave", label: "Two months in, leave next week?", value: "I joined 2 months ago. Can I take annual leave next week?" },
      { key: "paternity", label: "Not in the policy", value: "How many days of paternity leave do I get?" },
    ],
  },
  viz: [{ kind: "rag", title: "What the tool found in the vector store", caption: "The tiles light when search_policy runs: these three chunks, and nothing else of the document, are what the model reads." }],
  scene: {
    title: "Retrieve, then generate",
    caption: "The model never sees the whole policy: only what search_policy returns.",
    lanes: [
      { key: "rag", label: "ask_hr.py", sub: "an Agent + one tool, Runner.run", stages: [
        { id: "q", icon: "❓", t: "The question", s: "a policy the model never read" },
        { id: "m", icon: "🤖", t: "gpt-6-luna", s: "writes a search query, then answers", model: true },
        { id: "search", icon: "🔎", t: "search_policy", s: "3 nearest chunks", tools: ["search_policy"] },
        { id: "a", icon: "📝", t: "The answer", s: "with the chunk ids it used", out: true } ] },
    ],
  },

  async run(s, E) {
    const question = s.question || "I joined 2 months ago. Can I take annual leave next week?";
    // Lab 2A's store.py filled the vector store; here the browser builds it first.
    s.log("Filling the vector store hr_fixed (store.py from Lab 2A)…", "note");
    const chunks = fixedChunks(HR_POLICY), ids = fixedIds(chunks);
    s.viz("rag", { name: "hr_policy.txt", doc: HR_POLICY, cuts: chunks.map((_, i) => Math.min(HR_POLICY.length, (i + 1) * 300)) });
    await s.viz("rag", { chunks: { ids, docs: chunks } });
    const col = collection("hr_fixed", s.embed);
    await col.upsert({ ids, documents: chunks });
    s.viz("rag", { vectors: col.vectors });
    s.log(`${col.count()} chunks in the vector store`, "result");

    const queries = [];
    const tools = {
      search_policy: {
        description: "Search the company HR policy. Use it for any question about leave, claims, remote work or other staff rules.",
        parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
        run: async ({ query }) => {
          queries.push(query);
          const results = await col.query({ query_texts: [query], n_results: 3 });
          const hits = results.ids[0].map((id, k) => ({ id, distance: results.distances[0][k] }));
          await s.viz("rag", { results: hits, query });
          s.log(`  tool: search_policy ${query}`, "call");
          return results.ids[0].map((id, k) => `[${id}] ${results.documents[0][k]}`).join("\n\n");
        },
      },
    };
    s.log(`$ uv run ask_hr.py "${question}"`, "note");
    s.show("q", E.short(question, 40), "done");
    await s.step("start");
    const res = await E.runAgent(s, { instructions: INSTRUCTIONS, input: question, tools, maxTurns: 10 });   // Runner.run_sync(agent, ..., max_turns=10)

    const cited = [...new Set(res.text.match(/chunk-\d+/g) || [])];
    s.show("search", queries.length ? `query: ${E.short(queries[0], 40)}` : "never searched", queries.length ? "done" : "bad");
    s.show("a", cited.length ? `cites ${cited.join(", ")}` : E.short(res.text, 40), res.ended === "message" && (cited.length || s.case === "paternity") ? "good" : "bad");
    const checks = [
      E.check("The model asked for search_policy", queries.length > 0),
      E.check("It wrote its own query, not your words", queries.some((q) => q.trim().toLowerCase() !== question.trim().toLowerCase())),
      E.check("Runner.run ended on a message with no function_call", res.ended === "message"),
    ];
    if (s.case === "paternity") checks.push(E.check("It said the policy does not cover paternity leave, with no invented number", /(not|n't)\b[^.]{0,60}(say|cover|mention|include|specif)/i.test(res.text) && !/\b\d+\s+(days|weeks)\s+of\s+paternity/i.test(res.text)));
    else checks.push(E.check("The answer names the chunk ids it used", cited.length > 0));
    return {
      final: res.text,
      observe: [
        `You asked: "${question}"`,
        queries.length ? `The model searched for: "${queries.join("\" and \"")}". Compare the words with yours.` : "The model did not search.",
        "The three chunks went back as one function_call_output: the model read those and nothing else of the policy.",
        cited.length ? `The answer names ${cited.join(", ")}: the citation a reader can check.` : "The answer names no chunk id.",
      ],
      checks,
    };
  },
};
