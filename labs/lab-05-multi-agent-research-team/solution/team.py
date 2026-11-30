"""A multi-agent research team: a coordinator (the hub) and three specialists (the spokes).
Usage: uv run team.py "your research topic" """
import json
import sys

from agents import Agent, Runner, function_tool, trace
from dotenv import load_dotenv

import web_tools
import word_report

load_dotenv()
MODEL = "gpt-6-luna"


@function_tool
def web_search(query: str) -> str:
    """Search the web for current information. Returns the top results with title, url and description."""
    return web_tools.web_search(query)


@function_tool
def save_word_report(title: str, summary: str, sections_json: str) -> str:
    """Save the report as report.docx. sections_json is a JSON list of {"heading", "text", "sources"} objects."""
    return word_report.save_report(title, summary, json.loads(sections_json))


researcher = Agent(
    name="Researcher",
    model=MODEL,
    instructions=("Research ONE sub-question. Use web_search at most twice. Reply with 2 or 3 findings. "
                  "Every finding names its source URL, copied exactly from a search result. Never invent a source."),
    tools=[web_search],
)

checker = Agent(
    name="Checker",
    model=MODEL,
    instructions=("You check research findings. List any finding that has no source URL, and any sub-question with no findings. "
                  "Reply 'ALL CLEAR' if there is nothing to fix."),
)

reporter = Agent(
    name="Reporter",
    model=MODEL,
    instructions=("Write the final report from the findings you are given, and nothing else. "
                  "Summary under 80 words; one section per sub-question; each section keeps its source URLs. "
                  "Then call save_word_report once and reply with the file name."),
    tools=[save_word_report],
)

coordinator = Agent(
    name="Coordinator",
    model=MODEL,
    instructions=("You lead a research team. 1. Split the topic into 3 sub-questions that together cover it. "
                  "2. Call the researcher once per sub-question. 3. Send all findings to the checker; "
                  "if it reports a gap, research that sub-question once more. "
                  "4. Send the findings to the reporter. 5. Reply with the three sub-questions and the report's file name."),
    tools=[
        researcher.as_tool(tool_name="researcher", tool_description="Researches one sub-question on the web; returns findings with source URLs."),
        checker.as_tool(tool_name="checker", tool_description="Checks the findings for missing sources or empty sub-questions."),
        reporter.as_tool(tool_name="reporter", tool_description="Writes the final report from the findings and saves it as a Word document."),
    ],
)

topic = sys.argv[1]
with trace("Research team", metadata={"topic": topic[:200]}):
    result = Runner.run_sync(coordinator, topic, max_turns=20)

for item in result.new_items:
    if item.type == "tool_call_item":
        print("Coordinator ->", item.raw_item.name, item.raw_item.arguments[:100])
print()
print(result.final_output)
