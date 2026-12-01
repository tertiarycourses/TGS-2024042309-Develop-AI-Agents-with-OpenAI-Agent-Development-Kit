// Lab 2D · re-ranking. rerank.py in the browser.
// Step 1, fast and rough: vector search fetches the 5 nearest of Lab 2C's semantic chunks (all-MiniLM-L6-v2 in your browser).
// Step 2, slow and careful: an Agent with no tools (the Re-ranker) reads the question with all five; Runner.run_sync returns their order as a JSON list.
import { HR_POLICY, semanticChunks, semanticIds } from "./shared/hr_policy.js";
import { collection } from "./shared/chroma.js";

const INSTRUCTIONS = "Rank the passages by how well they answer the question, best first. Reply with a JSON list of the passage numbers only.";

export default {
  loop: "pipeline",
  pipelineTitle: "Wide, then careful: vector search, then a re-ranker",
  pipeline: [
    { id: "start", t: "Your question", s: "sys.argv[1]" },
    { id: "search", t: "Vector search", s: "5 nearest chunks" },
    { id: "call", t: "gpt-6-luna", s: "reads all 5 + question" },
    { id: "stop", t: "Best passage", s: "top of the new order" },
  ],
  codeCaption: "rerank.py, with the line executing now highlighted",
  code: [
    ["start", "question = sys.argv[1]"],
    ["search", "results = collection.query(query_texts=[question], n_results=5)     # step 1: fast and rough"],
    ["search", "ids, documents = results[\"ids\"][0], results[\"documents\"][0]"],
    ["search", "print(\"vector search order:\", ids)"],
    ["call", "numbered = \"\\n\\n\".join(f\"{number}: {document}\" for number, document in enumerate(documents))"],
    ["call", "ranker = Agent(                                                        # step 2: slow and careful"],
    ["call", "    name=\"Re-ranker\","],
    ["call", "    model=\"gpt-6-luna\","],
    ["call", "    instructions=INSTRUCTIONS,"],
    ["call", ")"],
    ["call", "result = Runner.run_sync(ranker, f\"Question: {question}\\n\\n{numbered}\")   # no tools: one turn"],
    ["stop", "order = json.loads(result.final_output)"],
    ["stop", "print(\"re-ranked order:    \", [ids[number] for number in order])"],
    ["stop", "print(\"\\nbest passage:\\n\" + documents[order[0]])"],
  ],
  ask: {
    label: "Your question (sys.argv[1])",
    presets: [
      { key: "quit", label: "If I quit…", value: "If I quit, do I have to pay anything back?" },
      { key: "late", label: "Working late", value: "Do I get paid for working late?" },
    ],
  },
  viz: [{ kind: "rank", title: "Five passages, two orders", caption: "Each row is one chunk of the policy. Watch them move when the re-ranker's order comes back." }],
  scene: {
    title: "The passage that sounds right, or the one that answers",
    caption: "Vector search compares meanings made separately; the re-ranker reads question and passage together.",
    lanes: [
      { key: "rr", label: "rerank.py", sub: "two steps", stages: [
        { id: "q", icon: "❓", t: "The question", s: "with a trap in its wording" },
        { id: "vec", icon: "🧭", t: "Step 1 · vector search", s: "5 nearest, fast" },
        { id: "llm", icon: "🤖", t: "Step 2 · gpt-6-luna re-ranks", s: "one call, five passages", model: true },
        { id: "best", icon: "🏆", t: "Best passage", s: "the new number 1", out: true, diff: true } ] },
    ],
  },

  async run(s, E) {
    const question = s.question || "If I quit, do I have to pay anything back?";
    s.log(`$ uv run rerank.py "${question}"`, "note");
    await s.step("start");
    s.show("q", E.short(question, 40), "done");
    const { chunks } = await semanticChunks(HR_POLICY, s.embed);
    const col = collection("hr_semantic", s.embed);         // Lab 2C's semantic chunks, built here in your browser
    await col.upsert({ ids: semanticIds(chunks), documents: chunks });

    await s.step("search");
    const results = await col.query({ query_texts: [question], n_results: 5 });
    const ids = results.ids[0], documents = results.documents[0];
    s.log(`vector search order: ${JSON.stringify(ids)}`, "turn");
    await s.viz("rank", { rows: ids.map((id, k) => ({ id, text: documents[k], distance: results.distances[0][k] })) });
    s.show("vec", ids.slice(0, 3).join(" · ") + " …", "done");

    await s.step("call");
    s.viz("rank", { reading: true });
    const numbered = documents.map((d, n) => `${n}: ${d}`).join("\n\n");
    const response = await E.callModel(s, { instructions: INSTRUCTIONS, input: `Question: ${question}\n\n${numbered}` });
    const raw = E.outputText(response);
    s.trace.push({ turn: 1, calls: [], text: raw, status: response.status, cut: E.cutOff(response), items: 1, usage: response.usage });
    let order = [];
    try { order = JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim()); } catch { s.log(`!! the reply was not a JSON list: ${raw}`, "error"); }
    order = order.filter((n) => Number.isInteger(n) && n >= 0 && n < ids.length);
    await s.step("stop");
    const reranked = order.map((n) => ids[n]);
    s.log(`re-ranked order:     ${JSON.stringify(reranked)}`, "turn");
    await s.viz("rank", { order: reranked });
    const best = order.length ? documents[order[0]] : "";
    s.log(`\nbest passage:\n${best}`, "reply");
    const expect = { quit: ["resignation", "training"], late: ["remote-work", "overtime"] }[s.case];
    s.show("llm", `replied ${E.short(raw, 30)}`, "done");
    s.show("best", reranked[0] ? `${reranked[0]} (was #${ids.indexOf(reranked[0]) + 1})` : "no order", !expect || reranked[0] === expect[1] ? "good" : "bad");
    return {
      final: best,
      finalTitle: `The best passage: ${reranked[0] || "?"}`,
      compare: { cols: [
        { title: "Step 1 · vector search", short: "Vector search", tone: expect && ids[0] !== expect[1] ? "trap" : "", verdict: `First: **${ids[0]}**` },
        { title: "Step 2 · re-ranked by gpt-6-luna", short: "Re-ranked", tone: expect && reranked[0] === expect[1] ? "fix" : "", verdict: `First: **${reranked[0] || "?"}**` } ],
        rows: ids.map((_, k) => [`#${k + 1}`, ids[k], reranked[k] ? (k === 0 ? { v: reranked[k], tone: "good" } : reranked[k]) : "—"]),
        note: "Vector search on the semantic chunks (live, 1 Dec 2026): resignation, training, probation, annual-leave, expense-claims. The earlier live re-rank, on section chunks, put training first." },
      checks: [
        E.check("Vector search fetched 5 chunks", ids.length === 5),
        E.check("The re-ranker replied with a JSON list of the 5 passage numbers", order.length === 5 && new Set(order).size === 5),
        ...(expect ? [E.check(`Vector search put ${expect[0]} first`, ids[0] === expect[0]), E.check(`The re-ranker moved ${expect[1]} to the top`, reranked[0] === expect[1])] : []),
        E.check("One call to gpt-6-luna, no tools", s.requests.length === 1 && !s.requests[0].tools),
      ],
    };
  },
};
