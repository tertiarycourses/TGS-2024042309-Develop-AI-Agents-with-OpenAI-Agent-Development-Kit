// Lab 2A · a vector store finds text by meaning. store.py in the browser: no language model, no API key.
// Cut hr_policy.txt every 300 characters, embed each chunk with all-MiniLM-L6-v2 (Chroma's default model),
// embed the question the same way, return the 3 nearest by squared L2 distance (Chroma's default).
import { HR_POLICY, fixedChunks, fixedIds } from "./shared/hr_policy.js";
import { collection, dot } from "./shared/chroma.js";

export default {
  model: false,
  loop: "pipeline",
  pipelineTitle: "Chunk, embed, store, then search by meaning",
  pipeline: [
    { id: "start", t: "hr_policy.txt", s: "8 sections" },
    { id: "chunk", t: "Chunk", s: "every 300 characters" },
    { id: "embed", t: "Embed", s: "all-MiniLM-L6-v2" },
    { id: "store", t: "Vector store", s: "text + 384 numbers" },
    { id: "query", t: "Your question", s: "embedded the same way" },
    { id: "search", t: "Nearest 3", s: "smallest distance" },
  ],
  codeCaption: "store.py, with the line executing now highlighted",
  code: [
    ["start", "text = open(\"hr_policy.txt\").read()"],
    ["chunk", "chunks = [text[start:start + 300] for start in range(0, len(text), 300)]   # every 300 characters"],
    ["", ""],
    ["store", "client = chromadb.PersistentClient(path=\"chroma_db\")"],
    ["store", "collection = client.get_or_create_collection(\"hr_fixed\")"],
    ["embed", "collection.upsert(ids=[f\"chunk-{number}\" for number in range(len(chunks))], documents=chunks)"],
    ["store", "print(collection.count(), \"chunks in the vector store\")"],
    ["", ""],
    ["query", "results = collection.query(query_texts=[sys.argv[1]], n_results=3)"],
    ["search", "for chunk_id, document, distance in zip(results[\"ids\"][0], results[\"documents\"][0], results[\"distances\"][0]):"],
    ["search", "    print(f\"\\n{chunk_id}  distance {distance:.2f}\")"],
    ["search", "    print(document)"],
  ],
  ask: {
    label: "Your question (sys.argv[1])",
    presets: [
      { key: "wfh", label: "In the policy's words", value: "How many days can I work from home?" },
      { key: "flat", label: "In other words", value: "Am I allowed to do my job from my flat?" },
      { key: "parking", label: "Not in the policy", value: "Is there free parking at the office?" },
    ],
  },
  viz: [{ kind: "rag", title: "The vector store, seen from inside", caption: "Each tile is one chunk: its text, the first 3 of its 384 numbers, and after the search its distance to your question. The real numbers come from the embedding model running in your browser." }],
  scene: {
    title: "From a text file to a search that understands meaning",
    caption: "No language model in this lab: only an embedding model, on your machine.",
    lanes: [
      { key: "store", label: "store.py", sub: "Chroma's defaults", stages: [
        { id: "doc", icon: "📄", t: "hr_policy.txt", s: "eight sections" },
        { id: "chunks", icon: "✂️", t: "Chunks", s: "a cut every 300 characters" },
        { id: "vecs", icon: "🔢", t: "Embeddings", s: "384 numbers per chunk" },
        { id: "q", icon: "❓", t: "Your question", s: "embedded the same way" },
        { id: "top", icon: "🎯", t: "Nearest 3", s: "smallest distance first", out: true } ] },
    ],
  },

  async run(s, E) {
    const question = s.question || "How many days can I work from home?";
    s.log(`$ uv run store.py "${question}"`, "note");
    await s.step("start");
    const text = HR_POLICY;                              // text = open("hr_policy.txt").read()
    s.show("doc", `${text.length.toLocaleString()} characters`, "done");

    await s.step("chunk");
    const chunks = fixedChunks(text);                    // every 300 characters
    const ids = fixedIds(chunks);
    s.viz("rag", { name: "hr_policy.txt", doc: text, cuts: chunks.map((_, i) => Math.min(text.length, (i + 1) * 300)) });
    await s.viz("rag", { chunks: { ids, docs: chunks } });
    s.log(`${chunks.length} chunks of up to 300 characters. chunk-1 starts with "${chunks[1].slice(0, 22).replace(/\n/g, " ")}…": cut mid-word.`, "stop");
    s.show("chunks", `${chunks.length} chunks`, "done");

    await s.step("embed");
    const col = collection("hr_fixed", s.embed);         // the embedding model runs in your browser
    await col.upsert({ ids, documents: chunks });
    s.viz("rag", { vectors: col.vectors });
    await s.step("store");
    s.log(`${col.count()} chunks in the vector store`, "turn");
    s.show("vecs", `${col.vectors.length} × ${col.vectors[0].length} numbers`, "done");

    await s.step("query");
    const results = await col.query({ query_texts: [question], n_results: 3 });
    s.show("q", E.short(question, 40), "done");
    await s.step("search");
    const hits = results.ids[0].map((id, k) => ({ id, document: results.documents[0][k], distance: results.distances[0][k] }));
    await s.viz("rag", { results: hits, query: question });
    for (const h of hits) { s.log(`\n${h.id}  distance ${h.distance.toFixed(2)}`, "call"); s.log(h.document, "result"); }

    // Squared L2 between two vectors of length 1 is 2 - 2 x cosine: check it on the nearest chunk.
    const q = results.query_vector, v = col.vectors[col.ids.indexOf(hits[0].id)];
    const viaCos = 2 - 2 * dot(q, v);
    const expect = { wfh: "chunk-2", flat: "chunk-2" }[s.case];
    s.show("top", hits.map((h) => `${h.id} ${h.distance.toFixed(2)}`).join(" · "), !expect || hits[0].id === expect ? "good" : "bad");
    return {
      final: `${hits[0].id} (distance ${hits[0].distance.toFixed(2)}):\n${hits[0].document}`,
      finalTitle: "The nearest chunk",
      observe: [
        `hr_policy.txt (${text.length.toLocaleString()} characters) became ${chunks.length} chunks. Look at the tiles: the cuts land wherever character 300 falls, even inside a word.`,
        `Each chunk became ${v.length} numbers. The first three of chunk-0: [${col.vectors[0].slice(0, 3).map((x) => x.toFixed(3)).join(", ")}…].`,
        `Your question became ${q.length} numbers with the same model, and the store measured its distance to all ${col.count()} chunks.`,
        `Nearest: ${hits.map((h) => `${h.id} ${h.distance.toFixed(2)}`).join(", ")}. The lab's own run of "How many days can I work from home?" gave chunk-2 0.89, chunk-0 1.09, chunk-1 1.38.`,
        `The distance is squared L2: ${hits[0].distance.toFixed(4)}, and 2 − 2 × cosine gives ${viaCos.toFixed(4)}. Same number.`,
      ],
      checks: [
        E.check("8 chunks in the vector store", col.count() === 8),
        E.check("Every chunk became 384 numbers", col.vectors.every((x) => x.length === 384)),
        E.check("Results come back nearest first", hits.every((h, k) => k === 0 || h.distance >= hits[k - 1].distance)),
        E.check("Squared L2 distance equals 2 − 2 × cosine", Math.abs(viaCos - hits[0].distance) < 1e-4),
        ...(expect ? [E.check(`${expect} (REMOTE WORK) came back first`, hits[0].id === expect)] : []),
        E.check("No language model was called", s.requests.length === 0),
      ],
    };
  },
};
