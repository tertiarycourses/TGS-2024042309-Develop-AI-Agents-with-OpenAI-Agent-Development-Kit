import sys

from agents import Agent, Runner, function_tool
from dotenv import load_dotenv

import web_tools

load_dotenv()


@function_tool
def web_search(query: str) -> str:
    """Search the web for current information. Use it for news, prices and anything recent."""
    return web_tools.web_search(query)


researcher = Agent(
    name="Researcher",
    model="gpt-6-luna",
    instructions="Research the question with web_search. Reply with 3 short findings, each with its source URL.",
    tools=[web_search],
)

coordinator = Agent(
    name="Coordinator",
    model="gpt-6-luna",
    instructions="You lead a research team. Send the question to the researcher, then answer in 3 sentences and list the source URLs.",
    tools=[researcher.as_tool(tool_name="researcher", tool_description="Researches one question on the web and returns findings with source URLs.")],
)

result = Runner.run_sync(coordinator, sys.argv[1])
print(result.final_output)
