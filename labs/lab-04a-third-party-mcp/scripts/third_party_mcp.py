import sys

from agents import Agent, HostedMCPTool, Runner
from dotenv import load_dotenv

load_dotenv()

deepwiki = HostedMCPTool(tool_config={
    "type": "mcp",                                   # a remote MCP server, run by someone else
    "server_label": "deepwiki",
    "server_url": "https://mcp.deepwiki.com/mcp",
    "require_approval": "never",
})

agent = Agent(
    name="Repo expert",
    model="gpt-6-luna",
    tools=[deepwiki],
)

result = Runner.run_sync(agent, sys.argv[1])

for item in result.new_items:
    if item.type == "mcp_list_tools_item":
        print("tools the server offers:", [tool.name for tool in item.raw_item.tools])
    if item.type == "tool_call_item" and item.raw_item.type == "mcp_call":
        print("tool:", item.raw_item.name, item.raw_item.arguments)
print(result.final_output)
