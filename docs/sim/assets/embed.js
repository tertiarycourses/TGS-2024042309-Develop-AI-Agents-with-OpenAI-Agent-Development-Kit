// Embeddings in your browser: all-MiniLM-L6-v2, the model Chroma uses when you give it none.
// transformers.js runs it on your machine, so no embedding API key and no credit are needed.
// Mean pooling + normalising gives the same 384 numbers per text as Chroma, so the distances match the labs.
// (We load the full-precision model, about 90 MB: the 23 MB quantised one moves distances enough to change the order.)
const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js";
export const EMBED_MODEL = "all-MiniLM-L6-v2";

let loading = null;
const cache = new Map();                      // text -> vector, so a text is embedded once per page

export function loadEmbedder(onStatus) {
  if (!loading) loading = (async () => {
    onStatus?.("Loading transformers.js…", true);
    const { pipeline } = await import(LIB);
    const seen = {};
    const ex = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
      dtype: "fp32", device: "wasm",
      progress_callback: (p) => {
        if (p.status === "progress" && p.total > 5e6) {
          seen[p.file] = p;
          const mb = (x) => (x / 1048576).toFixed(0);
          onStatus?.(`Downloading the embedding model ${EMBED_MODEL} (about 90 MB, once: your browser keeps it): ${mb(p.loaded)} of ${mb(p.total)} MB`, true);
        }
      },
    });
    onStatus?.(`Embedding model ready: ${EMBED_MODEL}, 384 numbers per text, running in your browser.`, false);
    return ex;
  })().catch((e) => { loading = null; throw e; });
  return loading;
}

// embed(texts) -> one vector (384 numbers, length 1) per text.
export async function embed(texts, onStatus) {
  const todo = texts.filter((t) => !cache.has(t));
  if (todo.length) {
    const ex = await loadEmbedder(onStatus);
    const out = (await ex(todo, { pooling: "mean", normalize: true })).tolist();
    todo.forEach((t, i) => cache.set(t, out[i]));
  }
  return texts.map((t) => cache.get(t));
}
