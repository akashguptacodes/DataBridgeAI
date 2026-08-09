import asyncio
import os
from app.mcp.client import connect, call_tool, disconnect

async def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    doc_server_path = os.path.join(base_dir, "mcp", "document_server.py")
    print(f"Connecting to {doc_server_path}")
    try:
        await connect(doc_server_path)
        print("Connected!")
        res = await call_tool("list_documents", {"tenant_id": "default"})
        print(f"Result: {res}")
    except Exception as e:
        import traceback
        traceback.print_exc()
    finally:
        await disconnect()

if __name__ == "__main__":
    asyncio.run(main())
