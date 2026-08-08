import sys
from contextlib import AsyncExitStack
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

# Global variables to store our connection state
session: ClientSession | None = None
exit_stack = AsyncExitStack()

async def connect(server_script_path: str):
    """Starts the MCP server process and establishes a connection."""
    global session
    print("Connecting...")
    try:
        # Define how to launch the server (e.g., `python basic_server.py`)
        server_params = StdioServerParameters(
            command=sys.executable, # Uses the current python interpreter
            args=[server_script_path]
        )
        
        # Start the stdio transport
        read, write = await exit_stack.enter_async_context(stdio_client(server_params))
        
        # Initialize the MCP session
        session = await exit_stack.enter_async_context(ClientSession(read, write))
        await session.initialize()
        
        print("Connected")
    except Exception as e:
        print(f"Connection failure: {e}")
        raise e

async def list_tools():
    """Fetches and returns the list of tools available on the server."""
    if not session:
        print("Error: Not connected.")
        return []
        
    response = await session.list_tools()
    return response.tools

async def call_tool(tool_name: str, arguments: dict):
    """Executes a tool on the server and returns the result."""
    if not session:
        print("Error: Not connected.")
        return None
        
    print(f"Calling Tool... [{tool_name}]")
    try:
        # Send the request to the server to execute the tool
        result = await session.call_tool(tool_name, arguments)
        return result.content
    except Exception as e:
        # Handles cases where tool doesn't exist or arguments are invalid
        print(f"Tool execution failed: {e}")
        return None

async def disconnect():
    """Closes the connection to the server cleanly."""
    global session
    print("Disconnecting...")
    await exit_stack.aclose()
    session = None
    print("Disconnected")
