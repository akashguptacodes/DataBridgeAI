import asyncio
import os
import sys

# Add the 'app' folder to the python path so we can reuse our mcp client
base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(base_dir)

from app.mcp.client import connect, call_tool, disconnect

async def main():
    server_path = os.path.join(base_dir, "mcp", "database_server.py")
    
    # 1. Connect
    await connect(server_path)
    print("-" * 40)
    
    # 2. List tables
    print("Listing Tables...")
    tables = await call_tool("list_tables", {})
    print(f"Result:\n{tables}\n")
    print("-" * 40)
    
    # 3. Describe one table (The User table from our Prisma schema)
    print("Describing 'User' table...")
    schema = await call_tool("describe_table", {"table_name": "User"})
    print(f"Result:\n{schema}\n")
    print("-" * 40)
    
    # 4. Run SELECT * FROM table LIMIT 5
    print("Executing SELECT query...")
    # Note: Prisma quotes table names if they start with uppercase in Postgres
    query = 'SELECT * FROM "User" LIMIT 5;'
    results = await call_tool("execute_query", {"sql": query})
    print(f"Result:\n{results}\n")
    print("-" * 40)
    
    # 5. Test Error Handling & Validation
    print("Testing Security Validation (Attempting to DROP table)...")
    rejected = await call_tool("execute_query", {"sql": 'DROP TABLE "User";'})
    print(f"Result:\n{rejected}\n")
    print("-" * 40)
    
    # 6. Disconnect
    await disconnect()

if __name__ == "__main__":
    asyncio.run(main())
