# Project rules for AI coding assistants

- Model: gpt-6-luna through the official OpenAI Agents SDK for Python (package openai-agents, import agents).
- The shop is CasaLuma Home, a fictional home and living store in Singapore. Amounts are in SGD.
- All customer and order data comes from backend.json. Never invent customers or orders.
- Run Python with `uv run`.
- Never open, print or ask for .env or the API key.
- MCP: the MCP Python SDK v2 (mcp>=2.3,<3). The server class is MCPServer from mcp.server.mcpserver; the client is ClientSession with stdio_client from mcp.client.stdio. Do not use FastMCP (that is the v1 name).
