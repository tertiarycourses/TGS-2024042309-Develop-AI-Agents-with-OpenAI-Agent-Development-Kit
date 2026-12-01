import asyncio
import sys

from agents import Agent, Runner
from agents.mcp import MCPServerStdio
from dotenv import load_dotenv

load_dotenv()


async def main():
    async with MCPServerStdio(params={"command": "uv", "args": ["run", "mcp_server.py"]}) as server:
        agent = Agent(
            name="Researcher",
            model="gpt-6-luna",
            instructions="Answer the question. Use your tools when you need facts. Name the source you used.",
            mcp_servers=[server],                                # the tools come from the MCP server
        )
        result = await Runner.run(agent, sys.argv[1])
        print(result.final_output)


asyncio.run(main())
