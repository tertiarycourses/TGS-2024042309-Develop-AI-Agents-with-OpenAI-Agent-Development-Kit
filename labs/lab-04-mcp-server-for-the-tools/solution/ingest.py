"""Load CasaLuma's policies into the Chroma vector database. Safe to run again: it rebuilds the collection.
Usage: uv run ingest.py"""
import chromadb

from rag import COLLECTION, DB_PATH, chunk_policies, collection, embed

chunks = chunk_policies()
client = chromadb.PersistentClient(path=str(DB_PATH))
if COLLECTION in [c.name for c in client.list_collections()]:
    client.delete_collection(COLLECTION)
col = collection()
col.add(ids=[c["id"] for c in chunks], documents=[c["text"] for c in chunks],
        embeddings=embed([c["text"] for c in chunks]),
        metadatas=[{k: c[k] for k in ("source", "section", "version")} for c in chunks])
print(f"Stored {col.count()} chunks from {len({c['source'] for c in chunks})} policy files in {DB_PATH.name}/")
for c in chunks:
    print(f"  {c['id']:<55} {len(c['text']):>4} chars")
