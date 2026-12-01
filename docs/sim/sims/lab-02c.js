// Lab 2C · improve the chunking: cut where the meaning changes. chunking.py in the browser: no language model, no API key.
// One policy, two collections: hr_fixed (Lab 2A's cut every 300 characters) and hr_semantic (a cut only where the
// similarity between the chunk so far and the next sentence drops below 0.12). The same question goes to both.
import { HR_POLICY, fixedChunks, fixedIds, semanticChunks, semanticIds } from "./shared/hr_policy.js";
import { collection } from "./shared/chroma.js";

export default {
  model: false,
  loop: "pipeline",
  pipelineTitle: "One policy, cut two ways, asked once",
  pipeline: [
    { id: "start", t: "hr_policy.txt", s: "split into sentences" },
    { id: "chunk", t: "Cut by meaning", s: "similarity < 0.12" },
    { id: "embed", t: "Store both", s: "hr_fixed | hr_semantic" },
    { id: "query", t: "Your question", s: "to both stores" },
    { id: "search", t: "Compare", s: "the nearest of each" },
  ],
  codeCaption: "chunking.py, with the line executing now highlighted",
  code: [
    ["start", "sentences = [s for line in text.split(\"\\n\") if line.strip() for s in re.split(r\"(?<=\\.) \", line.strip())]"],
    ["start", "embed = embedding_functions.DefaultEmbeddingFunction()  # the same small model Chroma uses for search"],
    ["chunk", "chunks = [sentences[0]]"],
    ["chunk", "for sentence in sentences[1:]:"],
    ["chunk", "    a, b = embed([chunks[-1], sentence])                 # the chunk so far, and the next sentence"],
    ["chunk", "    similarity = float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))"],
    ["chunk", "    if similarity < 0.12:                                # the meaning changes: start a new chunk"],
    ["chunk", "        chunks.append(sentence)"],
    ["chunk", "    else:                                                # same topic: keep adding to this chunk"],
    ["chunk", "        chunks[-1] = chunks[-1] + \"\\n\" + sentence"],
    ["embed", "semantic.upsert(ids=ids, documents=chunks)            # ids from each chunk's first line"],
    ["embed", "fixed = client.get_collection(\"hr_fixed\")             # Lab 2A's 300-character chunks"],
    ["query", "for label, collection in [(\"FIXED 300 CHARACTERS\", fixed), (\"SEMANTIC CHUNKS\", semantic)]:"],
    ["search", "    results = collection.query(query_texts=[sys.argv[1]], n_results=1)"],
    ["search", "    print(f\"--- {label}: {results['ids'][0][0]}  distance {results['distances'][0][0]:.2f}\")"],
  ],
  ask: {
    label: "Your question (sys.argv[1])",
    presets: [
      { key: "carry", label: "Carry-over and expiry", value: "How many unused leave days carry over, and when do they expire?" },
      { key: "notice", label: "Notice period", value: "What is the notice period if I resign?" },
    ],
  },
  viz: [{ kind: "cuts", title: "The same policy, cut two ways", caption: "Red cuts: every 300 characters, wherever they fall. Teal cuts: where the meaning changes. The chunk each store returns is shaded." }],
  scene: {
    title: "Half a rule, or the whole rule",
    caption: "Same question, same embedding model. Only the cutting differs.",
    lanes: [
      { key: "fixed", label: "hr_fixed", sub: "every 300 characters", stages: [
        { id: "fcut", icon: "✂️", t: "8 fixed chunks", s: "cuts fall mid-word" },
        { id: "fres", icon: "🎯", t: "Nearest chunk", s: "does it hold the whole rule?", out: true } ] },
      { key: "sem", label: "hr_semantic", sub: "cut where the meaning changes", stages: [
        { id: "scut", icon: "🧭", t: "Semantic chunks", s: "a cut when similarity < 0.12" },
        { id: "sres", icon: "🎯", t: "Nearest chunk", s: "does it hold the whole rule?", out: true, diff: true } ] },
    ],
  },

  async run(s, E) {
    const question = s.question || "How many unused leave days carry over, and when do they expire?";
    s.log(`$ uv run chunking.py "${question}"`, "note");
    await s.step("start");
    const text = HR_POLICY;

    await s.step("chunk");
    const fixedDocs = fixedChunks(text), fixedNames = fixedIds(fixedDocs);
    const { chunks, cuts } = await semanticChunks(text, s.embed);
    const names = semanticIds(chunks);
    for (const c of cuts) s.log(`cut before '${c.before}'  similarity ${c.similarity.toFixed(2)}`, "turn");
    s.viz("cuts", { side: "left", title: "Fixed size: a cut every 300 characters", doc: text, cuts: fixedDocs.map((_, i) => Math.min(text.length, (i + 1) * 300)) });
    s.viz("cuts", { side: "right", title: "Semantic: a cut where the meaning changes", doc: text, cuts: [...cuts.map((c) => text.indexOf(c.before)), text.length] });
    s.show("fcut", `${fixedDocs.length} chunks: ${fixedNames[0]} … ${fixedNames.at(-1)}`, "done");
    s.show("scut", `${chunks.length} chunks: ${names[0]} … ${names.at(-1)}`, "done");

    await s.step("embed");
    const fixed = collection("hr_fixed", s.embed), semantic = collection("hr_semantic", s.embed);
    await fixed.upsert({ ids: fixedNames, documents: fixedDocs });
    await semantic.upsert({ ids: names, documents: chunks });
    s.log(`${fixed.count()} fixed chunks, ${semantic.count()} semantic chunks: ${JSON.stringify(names)}`, "turn");

    await s.step("query");
    const out = {};
    for (const [label, col, side] of [["FIXED 300 CHARACTERS", fixed, "left"], ["SEMANTIC CHUNKS", semantic, "right"]]) {
      const r = await col.query({ query_texts: [question], n_results: 1 });
      const hit = { id: r.ids[0][0], distance: r.distances[0][0], document: r.documents[0][0] };
      out[side] = hit;
      await s.step("search");
      s.log(`\n--- ${label}: ${hit.id}  distance ${hit.distance.toFixed(2)}`, "call");
      s.log(hit.document, "result");
      s.viz("cuts", { side, hit: col.ids.indexOf(hit.id), note: `<b>Returned: ${hit.id} · distance ${hit.distance.toFixed(2)}</b>` });
    }
    const L = out.left, R = out.right;
    const carry = s.case === "carry";
    const whole = (d) => /expire on 31 March\./.test(d);
    s.show("fres", `${L.id} ${L.distance.toFixed(2)} · ends “…${L.document.trim().slice(-16)}”`, carry ? (whole(L.document) ? "good" : "bad") : "done");
    s.show("sres", `${R.id} ${R.distance.toFixed(2)} · ${whole(R.document) ? "holds “expire on 31 March.”" : "ends “…" + R.document.trim().slice(-16) + "”"}`, carry ? (whole(R.document) ? "good" : "bad") : "done");
    return {
      final: `FIXED 300 CHARACTERS · ${L.id} (${L.distance.toFixed(2)}):\n${L.document}\n\nSEMANTIC CHUNKS · ${R.id} (${R.distance.toFixed(2)}):\n${R.document}`,
      finalTitle: "What each store hands back",
      compare: { cols: [
        { title: "Fixed size: every 300 characters", short: "Fixed", tone: carry && !whole(L.document) ? "trap" : "", verdict: `${L.id}, distance ${L.distance.toFixed(2)}`, said: L.document },
        { title: "Semantic chunks", short: "Semantic", tone: carry ? "fix" : "", verdict: `${R.id}, distance ${R.distance.toFixed(2)}`, said: R.document } ],
        rows: [["Id a person can read", { v: L.id, tone: "bad" }, { v: R.id, tone: "good" }],
               ["Holds \"expire on 31 March\"", whole(L.document) ? "yes" : { v: "no", tone: "bad" }, whole(R.document) ? { v: "yes", tone: "good" } : "no"]],
        note: "The lab's live run of the carry-over question: chunk-0 at 0.88, annual-leave at 0.94. The semantic chunk sits a little further away because it also holds SICK LEAVE, yet only it has the whole rule." },
      observe: [
        `Fixed size made ${fixedDocs.length} chunks; one cut falls at character 300, inside the word "calendar".`,
        `Semantic chunking made ${chunks.length} chunks and cut ${cuts.length} times, each time at a heading: ${cuts.map((c) => c.before).join(", ")}.`,
        "No cut before SICK LEAVE: both sections are about leave, so their meanings stayed close. The threshold is your dial.",
        `The fixed store returned ${L.id} (${L.distance.toFixed(2)}); the semantic store returned ${R.id} (${R.distance.toFixed(2)}). Distance ranks; it does not judge completeness.`,
      ],
      checks: [
        E.check("8 fixed chunks; semantic chunking cut only at headings", fixed.count() === 8 && cuts.every((c) => c.before === c.before.toUpperCase())),
        ...(carry ? [
          E.check("Fixed: the nearest chunk lost the expiry date (it stops at \"next cal\")", !whole(L.document) && /next cal$/.test(L.document)),
          E.check("Semantic: annual-leave came back with the whole rule, \"expire on 31 March.\"", R.id === "annual-leave" && whole(R.document)),
        ] : [E.check("Both stores returned a chunk", !!L && !!R)]),
        E.check("No language model was called", s.requests.length === 0),
      ],
    };
  },
};
