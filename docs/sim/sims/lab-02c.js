// Lab 2C · how you cut decides what you find. chunking.py in the browser: no language model, no API key.
// One policy, two collections: hr_fixed (a cut every 300 characters) and hr_sections (one chunk per section).
// The same question goes to both, n_results=1, and you compare what each hands back.
import { HR_POLICY, fixedChunks, fixedIds, sectionChunks, sectionIds } from "./shared/hr_policy.js";
import { collection } from "./shared/chroma.js";

export default {
  model: false,
  loop: "pipeline",
  pipelineTitle: "One policy, cut two ways, asked once",
  pipeline: [
    { id: "start", t: "hr_policy.txt", s: "the same text" },
    { id: "chunk", t: "Cut two ways", s: "300 chars | sections" },
    { id: "embed", t: "Embed both", s: "all-MiniLM-L6-v2" },
    { id: "query", t: "Your question", s: "to both stores" },
    { id: "search", t: "Compare", s: "the nearest of each" },
  ],
  codeCaption: "chunking.py, with the line executing now highlighted",
  code: [
    ["start", "text = open(\"hr_policy.txt\").read()"],
    ["chunk", "sections = text.strip().split(\"\\n\\n\")                  # one chunk per policy section"],
    ["chunk", "names = [section.split(\"\\n\")[0].lower().replace(\" \", \"-\") for section in sections]"],
    ["embed", "by_section = client.get_or_create_collection(\"hr_sections\")"],
    ["embed", "by_section.upsert(ids=names, documents=sections)"],
    ["embed", "fixed = client.get_collection(\"hr_fixed\")           # Lab 2A's 300-character chunks"],
    ["", ""],
    ["query", "for label, collection in [(\"FIXED 300 CHARACTERS\", fixed), (\"ONE CHUNK PER SECTION\", by_section)]:"],
    ["search", "    results = collection.query(query_texts=[sys.argv[1]], n_results=1)"],
    ["search", "    print(f\"--- {label}: {results['ids'][0][0]}  distance {results['distances'][0][0]:.2f}\")"],
    ["search", "    print(results[\"documents\"][0][0])"],
  ],
  ask: {
    label: "Your question (sys.argv[1])",
    presets: [
      { key: "carry", label: "Carry-over and expiry", value: "How many unused leave days carry over, and when do they expire?" },
      { key: "notice", label: "Notice period", value: "What is the notice period if I resign?" },
    ],
  },
  viz: [{ kind: "cuts", title: "The same policy, cut two ways", caption: "Red cuts: every 300 characters, wherever they fall. Teal cuts: where each section ends. The chunk each store returns is shaded." }],
  scene: {
    title: "Half a rule, or the whole rule",
    caption: "Same question, same embedding model. Only the cutting differs.",
    lanes: [
      { key: "fixed", label: "hr_fixed", sub: "every 300 characters", stages: [
        { id: "fcut", icon: "✂️", t: "8 fixed chunks", s: "cuts fall mid-word" },
        { id: "fres", icon: "🎯", t: "Nearest chunk", s: "does it hold the whole rule?", out: true } ] },
      { key: "sect", label: "hr_sections", sub: "one per section", stages: [
        { id: "scut", icon: "📑", t: "8 section chunks", s: "cut where a section ends" },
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
    const sections = sectionChunks(text), names = sectionIds(sections);
    // Where each section ends in the original text, so the page can draw the teal cut lines.
    let at = 0; const sectionEnds = sections.map((sec) => { at = text.indexOf(sec, at) + sec.length; return at; });
    sectionEnds[sectionEnds.length - 1] = text.length;
    s.viz("cuts", { side: "left", title: "Fixed size: a cut every 300 characters", doc: text, cuts: fixedDocs.map((_, i) => Math.min(text.length, (i + 1) * 300)) });
    s.viz("cuts", { side: "right", title: "By structure: one chunk per section", doc: text, cuts: sectionEnds.map((e, i) => (i < sectionEnds.length - 1 ? e + 2 : e)) });
    s.show("fcut", `${fixedDocs.length} chunks: ${fixedNames[0]} … ${fixedNames.at(-1)}`, "done");
    s.show("scut", `${sections.length} chunks: ${names[0]} … ${names.at(-1)}`, "done");

    await s.step("embed");
    const fixed = collection("hr_fixed", s.embed), bySection = collection("hr_sections", s.embed);
    await fixed.upsert({ ids: fixedNames, documents: fixedDocs });
    await bySection.upsert({ ids: names, documents: sections });
    s.log(`${fixed.count()} fixed chunks, ${bySection.count()} section chunks`, "turn");

    await s.step("query");
    const out = {};
    for (const [label, col, side] of [["FIXED 300 CHARACTERS", fixed, "left"], ["ONE CHUNK PER SECTION", bySection, "right"]]) {
      const r = await col.query({ query_texts: [question], n_results: 1 });
      const hit = { id: r.ids[0][0], distance: r.distances[0][0], document: r.documents[0][0] };
      out[side] = hit;
      await s.step("search");
      s.log(`\n--- ${label}: ${hit.id}  distance ${hit.distance.toFixed(2)}`, "call");
      s.log(hit.document, "result");
      s.viz("cuts", { side, hit: col.ids.indexOf(hit.id), note: `<b>Returned: ${hit.id} · distance ${hit.distance.toFixed(2)}</b>. Ends: “…${hit.document.trim().slice(-34)}”` });
    }
    const L = out.left, R = out.right;
    const carry = s.case === "carry";
    s.show("fres", `${L.id} ${L.distance.toFixed(2)} · ends “…${L.document.trim().slice(-16)}”`, carry ? (/31 March/.test(L.document) ? "good" : "bad") : "done");
    s.show("sres", `${R.id} ${R.distance.toFixed(2)} · ends “…${R.document.trim().slice(-16)}”`, carry ? (/31 March/.test(R.document) ? "good" : "bad") : "done");
    return {
      final: `FIXED 300 CHARACTERS · ${L.id} (${L.distance.toFixed(2)}):\n${L.document}\n\nONE CHUNK PER SECTION · ${R.id} (${R.distance.toFixed(2)}):\n${R.document}`,
      finalTitle: "What each store hands back",
      compare: { cols: [
        { title: "Fixed size: every 300 characters", short: "Fixed", tone: carry && !/31 March/.test(L.document) ? "trap" : "", verdict: `${L.id}, distance ${L.distance.toFixed(2)}`, said: L.document },
        { title: "One chunk per section", short: "Sections", tone: carry ? "fix" : "", verdict: `${R.id}, distance ${R.distance.toFixed(2)}`, said: R.document } ],
        rows: [["Id a person can read", { v: L.id, tone: "bad" }, { v: R.id, tone: "good" }], ["Holds \"expire on 31 March\"", /31 March/.test(L.document) ? "yes" : { v: "no", tone: "bad" }, /31 March/.test(R.document) ? { v: "yes", tone: "good" } : "no"]],
        note: "The lab's live run of the carry-over question: chunk-0 at 0.88 against annual-leave at 0.79." },
      observe: [
        `Fixed size made ${fixedDocs.length} chunks; one cut falls at character 300, inside the word "calendar".`,
        `Sections made ${sections.length} chunks, each named after its heading: ${names.join(", ")}.`,
        `The fixed store returned ${L.id} (${L.distance.toFixed(2)}); the section store returned ${R.id} (${R.distance.toFixed(2)}).`,
        "The model can only be as right as the chunk it is given.",
      ],
      checks: [
        E.check("8 fixed chunks and 8 section chunks", fixed.count() === 8 && bySection.count() === 8),
        ...(carry ? [
          E.check("Fixed: the nearest chunk lost the expiry date (it stops at \"next cal\")", !/31 March/.test(L.document) && /next cal$/.test(L.document)),
          E.check("Sections: annual-leave came back whole, ending \"expire on 31 March.\"", R.id === "annual-leave" && /expire on 31 March\.$/.test(R.document.trim())),
          E.check("The section chunk sits closer to the question", R.distance < L.distance),
        ] : [E.check("Both stores returned a chunk", !!L && !!R)]),
        E.check("No language model was called", s.requests.length === 0),
      ],
    };
  },
};
