import sys
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

async def run_mcp_tool(server_script_path: str, tool_name: str, arguments: dict):
    """Safely connects to the server, executes a tool, and disconnects within a single context."""
    server_params = StdioServerParameters(
        command=sys.executable,
        args=[server_script_path]
    )
    
    print(f"Connecting to {server_script_path} for tool [{tool_name}]...")
    try:
        async with stdio_client(server_params) as (read, write):
            async with ClientSession(read, write) as session:
                await session.initialize()
                
                print(f"Calling Tool... [{tool_name}]")
                result = await session.call_tool(tool_name, arguments)
                return result.content
    except Exception as e:
        print(f"Tool execution failed: {e}")
        return None
