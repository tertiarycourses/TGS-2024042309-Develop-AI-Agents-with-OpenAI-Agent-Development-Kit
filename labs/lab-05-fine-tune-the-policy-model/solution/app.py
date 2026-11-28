"""CasaLuma Home storefront with the support chatbot. The chatbot calls the same agentic loop as agent.py.
Run: uv run uvicorn app:app --reload --port 8000   then open http://127.0.0.1:8000"""
import json
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from agents import SQLiteSession

from contextlib import asynccontextmanager

from agent import connect, disconnect, run_agent_async

HERE = Path(__file__).parent


@asynccontextmanager
async def lifespan(app):
    await connect()        # start the MCP server once, not on every chat message
    yield
    await disconnect()

app = FastAPI(title="CasaLuma Home", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=HERE / "static"), name="static")


class ChatIn(BaseModel):
    message: str
    session_id: str


@app.get("/")
def home():
    return FileResponse(HERE / "static" / "index.html")


@app.get("/api/products")
def products():
    return json.loads((HERE / "backend.json").read_text())["products"]


@app.get("/policy")
def policy_page():
    return FileResponse(HERE / "static" / "policy.html")


class AskIn(BaseModel):
    message: str


@app.post("/api/policy-chat")
async def policy_chat(body: AskIn):
    from policy_bot import ask_async, fine_tuned_id   # the second chatbot: fine-tuned model, no RAG, no tools
    return {"reply": await ask_async(body.message), "model": fine_tuned_id()}


@app.post("/api/chat")
async def chat(body: ChatIn):
    session = SQLiteSession(body.session_id, str(HERE / "chat_sessions.db"))   # remembers this visitor's conversation
    out = await run_agent_async(body.message, session=session)
    return {"reply": out["text"], "calls": out["calls"], "turns": out["turns"]}
