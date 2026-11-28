"""The second chatbot: CasaLuma's fine-tuned policy model, with NO RAG and NO tools.
Everything it knows about the policies came from fine-tuning.
Usage: uv run policy_bot.py "your policy question" """
import asyncio
import sys
from pathlib import Path

from dotenv import load_dotenv
from openai import AsyncOpenAI

from agents import Agent, OpenAIChatCompletionsModel, Runner

load_dotenv()
SYSTEM = ("You are Luma, CasaLuma Home's policy assistant. Answer questions about CasaLuma's policies in one to three "
          "sentences, in SGD. If a question is not covered by CasaLuma's policies, say so and offer to pass it to a colleague.")
MODEL_FILE = Path(__file__).with_name("ft_model.txt")


def make_agent(model_id: str, name: str = "Luma policy assistant (fine-tuned, no RAG)") -> Agent:
    # Fine-tuned models are served through Chat Completions, so wrap the model id in OpenAIChatCompletionsModel.
    return Agent(name=name, instructions=SYSTEM,
                 model=OpenAIChatCompletionsModel(model=model_id, openai_client=AsyncOpenAI()))


def fine_tuned_id() -> str:
    if not MODEL_FILE.exists():
        raise SystemExit("No ft_model.txt yet. Run uv run fine_tune.py first, or uv run fine_tune.py --status")
    return MODEL_FILE.read_text().strip()


async def ask_async(question: str) -> str:
    result = await Runner.run(make_agent(fine_tuned_id()), question)
    return str(result.final_output)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit('Usage: uv run policy_bot.py "your policy question"')
    print(f"Model: {fine_tuned_id()}\n")
    print(asyncio.run(ask_async(sys.argv[1])))
