import asyncio
import os
from client import connect, list_tools, call_tool, disconnect

async def main():
    # Construct absolute path to the server we built earlier
    # We are in apps/ai-service/app/mcp, the server is in apps/ai-service/mcp
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    server_path = os.path.join(base_dir, "mcp", "basic_server.py")
    
    # 1. Connect
    await connect(server_path)
    print("-" * 40)
    
    # 2. Print available tools
    tools = await list_tools()
    print("Available Tools on Server:")
    for t in tools:
        print(f"- {t.name}: {t.description}")
    print("-" * 40)
    
    # 3. Execute all requested tools
    
    res = await call_tool("ping", {})
    print(f"Result: {res}\n")
    
    res = await call_tool("echo", {"message": "Hello MCP"})
    print(f"Result: {res}\n")
    
    res = await call_tool("add", {"a": 10, "b": 20})
    print(f"Result: {res}\n")
    
    res = await call_tool("current_time", {})
    print(f"Result: {res}\n")
    
    res = await call_tool("random_number", {"min_val": 1, "max_val": 100})
    print(f"Result: {res}\n")
    
    print("-" * 40)
    print("Testing Error Handling:")
    
    # Test invalid tool
    await call_tool("fake_tool", {})
    
    # Test invalid arguments (missing 'b')
    await call_tool("add", {"a": 10})
    
    print("-" * 40)
    
    # 5. Disconnect
    await disconnect()

if __name__ == "__main__":
    asyncio.run(main())
