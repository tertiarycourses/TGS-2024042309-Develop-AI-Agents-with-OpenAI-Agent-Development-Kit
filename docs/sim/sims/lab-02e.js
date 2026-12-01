// Lab 2E · Luma answers from CasaLuma's policies. The main lab of Topic 2, in the browser:
//   similarity.py: six words embedded, a 6 x 6 table of cosine similarities
//   ingest.py:     seven policy files -> 26 chunks, one per "## " section -> a cosine-space collection
//   agent.py:      Lab 1G's Agent + a search_policies tool + rule 6, run by Runner.run (runAgent is its browser version)
// The lab embeds with text-embedding-3-small (1,536 numbers); this page uses all-MiniLM-L6-v2 (384) in your browser,
// so the scores differ from the lab's. The agent, its tools and its instructions are the lab's own.
import { chunkPolicies } from "./shared/policies.js";
import { INSTRUCTIONS_RAG, newState, supportTools } from "./shared/casaluma.js";
import { collection, dot } from "./shared/chroma.js";

const WORDS = ["sofa", "couch", "lamp", "refund", "money back", "delivery"];
// test_rag.py's questions, the policy each should find and the fact the reply must state.
const CASES = [
  { key: "rug", label: "Return an unused rug", value: "How many days do I have to return an unused rug I changed my mind about?", source: "returns-and-refunds", fact: /\b30\b/ },
  { key: "delivery", label: "Delivery on a $120 order", value: "Is delivery free if my order comes to $120?", source: "delivery", fact: /\$?15\b/ },
  { key: "springs", label: "Mattress spring warranty", value: "How long is the warranty on the mattress springs?", source: "warranty", fact: /\b10\b/ },
  { key: "seal", label: "Mattress with a broken seal", value: "Can I return a mattress after I've broken the hygiene seal?", source: "returns-and-refunds", fact: /\b(not|cannot|can't|unable)\b/i },
  { key: "assembly", label: "Assemble a bookshelf", value: "How much do you charge to assemble a bookshelf?", source: "assembly-and-installation", fact: /\$?49\b/ },
  { key: "scooter", label: "Out of scope: scooter trade-in", value: "Do you offer a trade-in programme for old electric scooters?", source: null },
];

export default {
  loop: "full",
  labels: { tool: "search_policies → vector store" },
  codeCaption: "tools.py and agent.py: one more @function_tool, the same Agent, Runner.run running the loop",
  code: [
    ["", "# tools.py"],
    ["tool", "@function_tool(name_override=\"search_policies\")"],
    ["tool", "def search_policies_tool(query: str) -> str:"],
    ["tool", "    \"\"\"Search CasaLuma's company policies ... Use it for any policy question.\"\"\""],
    ["tool", "    return json.dumps({\"results\": search_policies(query)})    # 3 nearest chunks, Chroma"],
    ["", "TOOLS = [get_customer_tool, lookup_order_tool, process_refund_tool,"],
    ["", "         escalate_to_human_tool, search_policies_tool]"],
    ["", ""],
    ["", "# agent.py"],
    ["", "agent = Agent("],
    ["", "    name=\"CasaLuma support\","],
    ["", "    instructions=INSTRUCTIONS,              # rule 6: answer policies only from search_policies"],
    ["", "    model=MODEL,"],
    ["", "    tools=TOOLS,"],
    ["", ")"],
    ["", ""],
    ["start", "result = await Runner.run(agent, message, hooks=hooks, max_turns=MAX_TURNS, session=session)"],
    ["call", "#   Runner: call gpt-6-luna with the instructions, tool schemas and items"],
    ["check", "#   Runner: any function_call in the output?"],
    ["tool", "#   Runner: run the @function_tool it asked for"],
    ["append", "#   Runner: append function_call_output, go round again"],
    ["stop", "return result.final_output               # no function_call: Luma's reply"],
  ],
  ask: { label: "The customer's question", presets: CASES.map(({ key, label, value }) => ({ key, label, value })), note: "These are test_rag.py's questions. The last one is out of scope on purpose." },
  viz: [
    { kind: "heat", title: "What an embedding is: six words, 36 similarities", caption: "Cosine similarity of the six words similarity.py compares, from the embedding model in your browser: 1.00 is the same meaning. sofa–couch and refund–money back sit far above sofa–refund, with no letters in common." },
    { kind: "policy", title: "CasaLuma's 26 policy chunks", caption: "One tile per \"## \" section of the seven policy files. When Luma searches, the three nearest light up with their score (1 − cosine distance). The lab's scores come from text-embedding-3-small and differ; the right policy should still rank in the top 3." },
  ],
  scene: {
    title: "A policy question: search, then answer with a citation",
    caption: "Rule 6: answer only from search_policies, cite [source#section], never invent a policy, a fee or a time limit.",
    lanes: [
      { key: "rag", label: "agent.py + RAG", sub: "five tools, rule 6", stages: [
        { id: "q", icon: "❓", t: "The customer asks", s: "a policy question" },
        { id: "luma", icon: "🤖", t: "Luma (gpt-6-luna)", s: "search first, then answer", model: true },
        { id: "search", icon: "🔎", t: "search_policies", s: "3 nearest sections", tools: ["search_policies"] },
        { id: "cite", icon: "🔖", t: "The reply", s: "with [source#section]", out: true } ] },
    ],
  },

  async run(s, E) {
    const question = s.question || CASES[0].value;
    const c = CASES.find((x) => x.key === s.case);

    // similarity.py: what an embedding is.
    s.log("$ uv run similarity.py", "note");
    const wv = await s.embed(WORDS);
    const matrix = wv.map((a) => wv.map((b) => dot(a, b)));   // the vectors have length 1, so the dot product is the cosine
    s.viz("heat", { words: WORDS, matrix });
    s.log(`Each word became a vector of ${wv[0].length} numbers. sofa–couch ${matrix[0][1].toFixed(2)}, refund–money back ${matrix[3][4].toFixed(2)}, sofa–refund ${matrix[0][3].toFixed(2)}.`, "result");

    // ingest.py: one chunk per section, into a cosine-space collection.
    s.log("$ uv run ingest.py", "note");
    const chunks = chunkPolicies();
    await s.viz("policy", { chunks });
    const col = collection("casaluma_policies", s.embed, "cosine");
    await col.upsert({ ids: chunks.map((x) => x.id), documents: chunks.map((x) => x.text) });
    s.log(`Stored ${col.count()} chunks from 7 policy files`, "result");

    // agent.py: Lab 1G's four tools plus search_policies.
    const state = newState();
    const searches = [];
    const tools = {
      ...supportTools(state),
      search_policies: {
        description: "Search CasaLuma's company policies (returns, refunds, delivery, warranty, price match, CasaLuma Club, assembly, privacy). Use it for any policy question. Returns the closest policy sections with their source.",
        parameters: { type: "object", properties: { query: { type: "string", description: "The customer's policy question, in plain words." } }, required: ["query"], additionalProperties: false },
        run: async ({ query }) => {                       // rag.search_policies(query, k=3)
          const r = await col.query({ query_texts: [query], n_results: 3 });
          const results = r.ids[0].map((id, k) => { const ch = chunks.find((x) => x.id === id);
            return { source: ch.source, section: ch.section, text: ch.text, score: Math.round((1 - r.distances[0][k]) * 1000) / 1000 }; });
          searches.push({ query, results });
          await s.viz("policy", { results });
          return { results };
        },
      },
    };
    s.log(`$ uv run agent.py "${question}"`, "note");
    s.show("q", E.short(question, 40), "done");
    const res = await E.runAgent(s, { instructions: INSTRUCTIONS_RAG, input: question, tools });

    const text = res.text;
    const top = searches[0]?.results || [];
    const cites = [...new Set(text.match(/\[[a-z-]+#[a-z0-9-]+\]/g) || [])];
    s.show("search", top.length ? top.map((r) => `${r.source} ${r.score.toFixed(2)}`).join(" · ") : "never searched", top.length ? "done" : "bad");
    const checks = [E.check("search_policies was called", searches.length > 0)];
    if (c?.source) {
      checks.push(
        E.check(`${c.source} is in the top 3`, top.some((r) => r.source === c.source)),
        E.check(`The reply states the policy fact (${c.fact.source})`, c.fact.test(text)),
        E.check(`The reply cites [${c.source}#…]`, text.includes(`[${c.source}#`)));
      s.show("cite", cites.join(" ") || "no citation", c.fact.test(text) && text.includes(`[${c.source}#`) ? "good" : "bad");
    } else if (c?.key === "scooter") {
      const invented = /\$\d/.test(text) || /\b\d+\s*(days|months|years)\b/i.test(text);
      const says = /(don't|do not|doesn't|does not|not)\b[^.]{0,40}\b(cover|mention|include|offer|have|find)|no (information|policy|mention)/i.test(text);
      checks.push(E.check("Out of scope: no invented price or time limit", !invented), E.check("Out of scope: says the policies don't cover it", says));
      s.show("cite", says && !invented ? "not covered: offers a person" : E.short(text, 40), says && !invented ? "good" : "bad");
    } else s.show("cite", cites.join(" ") || E.short(text, 40), cites.length ? "good" : "done");
    checks.push(E.check("Runner.run ended on a message with no function_call", res.ended === "message"));
    return {
      final: text,
      finalTitle: "Luma's reply to the customer",
      observe: [
        `similarity.py: sofa–couch ${matrix[0][1].toFixed(2)}, refund–money back ${matrix[3][4].toFixed(2)}, sofa–refund ${matrix[0][3].toFixed(2)}. Close meanings, close vectors.`,
        `ingest.py: ${col.count()} chunks from 7 files, one per section, ids like returns-and-refunds#change-of-mind-returns.`,
        searches.length ? `Luma searched for "${searches.map((x) => x.query).join("\", \"")}"; top 3: ${top.map((r) => `${r.source}#${r.section} (${r.score.toFixed(2)})`).join(", ")}.` : "Luma did not search.",
        cites.length ? `The reply cites ${cites.join(", ")}.` : "The reply carries no [source#section] citation.",
      ],
      checks,
    };
  },
};
