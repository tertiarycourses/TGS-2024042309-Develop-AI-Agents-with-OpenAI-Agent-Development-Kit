"""CasaLuma Home storefront with the support chatbot. The chatbot calls the same agentic loop as agent.py.
Run: uv run uvicorn app:app --reload --port 8000   then open http://127.0.0.1:8000"""
import json
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from agents import SQLiteSession

from agent import run_agent_async

HERE = Path(__file__).parent
app = FastAPI(title="CasaLuma Home")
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


@app.post("/api/chat")
async def chat(body: ChatIn):
    session = SQLiteSession(body.session_id, str(HERE / "chat_sessions.db"))   # remembers this visitor's conversation
    out = await run_agent_async(body.message, session=session)
    return {"reply": out["text"], "calls": out["calls"], "turns": out["turns"]}
