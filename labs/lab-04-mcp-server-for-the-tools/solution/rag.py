"""Retrieval for CasaLuma's company policies: OpenAI embeddings stored in a local Chroma vector database."""
import os
import re
from pathlib import Path

import chromadb
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
HERE = Path(__file__).parent
POLICIES = HERE / "policies"
DB_PATH = HERE / "chroma_db"
COLLECTION = "casaluma_policies"
EMBED_MODEL = os.getenv("EMBED_MODEL", "text-embedding-3-small")


def embed(texts: list[str]) -> list[list[float]]:
    """Turn each text into an embedding vector (1,536 numbers for text-embedding-3-small)."""
    resp = OpenAI().embeddings.create(model=EMBED_MODEL, input=texts)
    return [d.embedding for d in resp.data]


def chunk_policies() -> list[dict]:
    """Split every policy file into one chunk per '## ' section, keeping the source and section as metadata."""
    chunks = []
    for path in sorted(POLICIES.glob("*.md")):
        title, version, body = path.stem, "", path.read_text()
        m = re.search(r"Policy version ([\d.]+)", body)
        version = m.group(1) if m else "unknown"
        for part in re.split(r"^## ", body, flags=re.M)[1:]:
            section, _, text = part.partition("\n")
            slug = re.sub(r"[^a-z0-9]+", "-", section.lower()).strip("-")
            chunks.append({"id": f"{title}#{slug}", "text": f"{section.strip()}. {text.strip()}",
                           "source": title, "section": slug, "version": version})
    return chunks


def collection():
    client = chromadb.PersistentClient(path=str(DB_PATH))
    return client.get_or_create_collection(COLLECTION, configuration={"hnsw": {"space": "cosine"}})


def search_policies(query: str, k: int = 3) -> list[dict]:
    """Return the k policy chunks closest in meaning to the query, with a cosine similarity score."""
    col = collection()
    if col.count() == 0:
        raise RuntimeError("The vector database is empty. Run: uv run ingest.py")
    res = col.query(query_embeddings=embed([query]), n_results=k, include=["documents", "metadatas", "distances"])
    return [{"source": m["source"], "section": m["section"], "text": d, "score": round(1 - dist, 3)}
            for d, m, dist in zip(res["documents"][0], res["metadatas"][0], res["distances"][0])]
