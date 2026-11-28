"""The same MCP server, a different framework: a LangChain agent uses CasaLuma's four tools.
Each MCP tool becomes a LangChain StructuredTool, so LangChain does OpenAI function calling with it.
Usage: uv run langchain_client.py --list              (list the tools LangChain loaded, no model call)
       uv run langchain_client.py "customer message"  (run a LangChain agent on gpt-6-luna)"""
import asyncio
import os
import sys

from dotenv import load_dotenv
from langchain_core.tools import StructuredTool
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

load_dotenv()
MODEL = os.getenv("OPENAI_MODEL", "gpt-6-luna")
HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = StdioServerParameters(command=sys.executable, args=[os.path.join(HERE, "mcp_server.py")], cwd=HERE)


def as_langchain_tool(session: ClientSession, mcp_tool) -> StructuredTool:
    """Wrap one MCP tool: LangChain sees its name, description and JSON schema, and calls it over MCP."""
    async def call(**kwargs):
        res = await session.call_tool(mcp_tool.name, kwargs)
        return res.content[0].text if res.content else ""
    return StructuredTool.from_function(coroutine=call, name=mcp_tool.name, description=mcp_tool.description,
                                        args_schema=mcp_tool.input_schema)


async def main(argv):
    async with stdio_client(SERVER) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            tools = [as_langchain_tool(session, t) for t in (await session.list_tools()).tools]
            if not argv or argv[0] == "--list":
                print(f"LangChain loaded {len(tools)} tools from the MCP server:")
                for t in tools:
                    print(f"  {t.name:<18} args: {', '.join(t.args)}")
                return
            from langchain.agents import create_agent
            from langchain_openai import ChatOpenAI
            agent = create_agent(ChatOpenAI(model=MODEL), tools,
                                 system_prompt="You are CasaLuma Home's support agent. Verify the customer with "
                                               "get_customer first. Refund damaged items that have a photo. "
                                               "Reply in under 80 words.")
            result = await agent.ainvoke({"messages": [{"role": "user", "content": argv[0]}]})
            for m in result["messages"]:
                for call in getattr(m, "tool_calls", None) or []:
                    print(f"  tool call: {call['name']}({call['args']})")
            print("\n=== Reply ===\n" + result["messages"][-1].content)


asyncio.run(main(sys.argv[1:]))
