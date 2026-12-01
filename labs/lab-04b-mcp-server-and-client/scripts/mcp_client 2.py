import asyncio

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

SERVER = StdioServerParameters(command="uv", args=["run", "mcp_server.py"])


async def main():
    async with stdio_client(SERVER) as (read, write):            # start the server
        async with ClientSession(read, write) as session:        # open an MCP session
            await session.initialize()
            listed = await session.list_tools()
            for tool in listed.tools:
                print("tool:", tool.name, "-", tool.description)
            result = await session.call_tool("wikipedia_summary", {"topic": "Merlion"})
            print("\nwikipedia_summary(Merlion) ->", result.content[0].text[:200])


asyncio.run(main())
