// A tiny vector store with the same shape as Chroma's Python API, so the labs read the same:
//   collection.upsert({ ids, documents })  and  collection.query({ query_texts, n_results })
// It keeps each text beside its embedding and returns the nearest ones.
// space "l2" is Chroma's default: SQUARED L2 distance. For vectors of length 1 that is 2 - 2 x cosine.
// space "cosine" (Lab 2E's collection) returns 1 - cosine similarity.

export const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
export const l2sq = (a, b) => a.reduce((sum, x, i) => sum + (x - b[i]) ** 2, 0);

export function collection(name, embed, space = "l2") {
  const ids = [], documents = [], vectors = [];
  return {
    name, space, ids, documents, vectors,
    count: () => ids.length,
    async upsert(o) {
      const vecs = await embed(o.documents);              // Chroma embeds each document for you
      o.ids.forEach((id, i) => {
        const at = ids.indexOf(id);
        if (at >= 0) { documents[at] = o.documents[i]; vectors[at] = vecs[i]; }
        else { ids.push(id); documents.push(o.documents[i]); vectors.push(vecs[i]); }
      });
    },
    async query(o) {
      const [q] = o.query_embeddings || await embed(o.query_texts);
      const scored = ids.map((id, i) => ({ id, document: documents[i],
        distance: space === "cosine" ? 1 - dot(q, vectors[i]) : l2sq(q, vectors[i]) }))
        .sort((a, b) => a.distance - b.distance).slice(0, o.n_results || 10);
      return { ids: [scored.map((r) => r.id)], documents: [scored.map((r) => r.document)],
               distances: [scored.map((r) => r.distance)], query_vector: q };
    },
  };
}
