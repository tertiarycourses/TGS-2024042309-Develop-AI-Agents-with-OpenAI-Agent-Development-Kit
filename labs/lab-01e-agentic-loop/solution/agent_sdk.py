"""Lab 1E, part 2: the same agent on the OpenAI Agents SDK. Runner.run_sync is the loop.
Usage: uv run agent_sdk.py "your question"."""
import sys

from agents import Agent, Runner, function_tool
from dotenv import load_dotenv

import web_tools

load_dotenv()


@function_tool
def web_search(query: str) -> str:
    """Search the web for current information. Use it for news, prices and anything recent."""
    return web_tools.web_search(query)


@function_tool
def wikipedia_summary(topic: str) -> str:
    """Get the summary of one Wikipedia page. Use it for background facts about a person, place or thing."""
    return web_tools.wikipedia_summary(topic)


agent = Agent(
    name="Researcher",
    model="gpt-6-luna",
    instructions="Answer the question. Use your tools when you need facts. Name the source you used.",
    tools=[web_search, wikipedia_summary],
)

result = Runner.run_sync(agent, sys.argv[1])        # call the model, run the tools, repeat until done
print(result.final_output)
