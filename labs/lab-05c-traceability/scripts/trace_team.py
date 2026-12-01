import sys

from agents import Agent, Runner, function_tool, trace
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
    instructions="Research ONE sub-question with web_search. Reply with 2 short findings, each with its source URL.",
    tools=[web_search],
)

writer = Agent(
    name="Writer",
    model="gpt-6-luna",
    instructions="Write a short report from the findings you are given: a title, one paragraph per sub-question, then a list of sources. Use only the findings.",
)

coordinator = Agent(
    name="Coordinator",
    model="gpt-6-luna",
    instructions=("You lead a research team. 1. Split the topic into exactly 3 sub-questions. "
                  "2. Call the researcher once for each sub-question. "
                  "3. Give the writer all the findings. 4. Reply with the writer's report, unchanged."),
    tools=[
        researcher.as_tool(tool_name="researcher", tool_description="Researches one sub-question and returns findings with source URLs."),
        writer.as_tool(tool_name="writer", tool_description="Turns findings into a short report with sources."),
    ],
)

with trace("Research team"):                                    # one trace for the whole run
    result = Runner.run_sync(coordinator, sys.argv[1], max_turns=12)
for item in result.new_items:
    if item.type == "tool_call_item":
        print("Coordinator ->", item.raw_item.name, item.raw_item.arguments[:90])
print()
print(result.final_output)
print("\nOpen https://platform.openai.com/traces to see every agent, tool call and result in this run.")
