import sys

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
client = OpenAI()

DEEPWIKI = {
    "type": "mcp",                                   # a remote MCP server, run by someone else
    "server_label": "deepwiki",
    "server_url": "https://mcp.deepwiki.com/mcp",
    "require_approval": "never",
}

response = client.responses.create(model="gpt-6-luna", tools=[DEEPWIKI], input=sys.argv[1])

for item in response.output:
    if item.type == "mcp_list_tools":
        print("tools the server offers:", [tool.name for tool in item.tools])
    if item.type == "mcp_call":
        print("tool:", item.name, item.arguments)
print(response.output_text)
