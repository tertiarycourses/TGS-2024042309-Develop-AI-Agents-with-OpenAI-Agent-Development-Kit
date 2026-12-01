"""Lab 1F: the same agent as Lab 1E's loop.py, built with the OpenAI Agents SDK. Same model, instructions and tools.
Agent holds them; Runner.run_sync runs the loop you wrote by hand in Lab 1E. Usage: uv run agent.py, then type your question."""
from agents import Agent, Runner, function_tool
from dotenv import load_dotenv

import tools

load_dotenv()
INSTRUCTIONS = "Answer the question and name the sources you used. Check facts with your tools: pick the tool whose description fits."


@function_tool                                  # writes the schema for you, from the type hints and the docstring
def web_search(query: str) -> str:
    """Search the web for current information. Use it for news, prices and anything recent.
    Args:
        query: What to search for.
    """
    print("Tool: web_search", {"query": query})
    return tools.web_search(query)


@function_tool
def wikipedia_summary(topic: str) -> str:
    """Get the summary of one Wikipedia page. Use it for background facts about a person, place or thing.
    Args:
        topic: The page title, for example Singapore.
    """
    print("Tool: wikipedia_summary", {"topic": topic})
    return tools.wikipedia_summary(topic)


agent = Agent(
    name="Researcher",
    model="gpt-6-luna",
    instructions=INSTRUCTIONS,
    tools=[web_search, wikipedia_summary],
)

question = input("You: ")                       # type your question and press Enter
result = Runner.run_sync(agent, question, max_turns=10)    # loop.py's whole while loop, plus a brake
print(result.final_output)
