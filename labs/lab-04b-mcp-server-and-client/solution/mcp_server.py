from mcp.server.mcpserver import MCPServer

import web_tools

server = MCPServer("web-tools")


@server.tool()
def web_search(query: str) -> str:
    """Search the web for current information. Use it for news, prices and anything recent."""
    return web_tools.web_search(query)


@server.tool()
def wikipedia_summary(topic: str) -> str:
    """Get the summary of one Wikipedia page. Use it for background facts about a person, place or thing."""
    return web_tools.wikipedia_summary(topic)


server.run()            # stdio: wait for a client on stdin and stdout
