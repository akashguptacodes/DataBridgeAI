import asyncio
import os
import sys

# Add the 'app' folder to python path to reuse our mcp client
base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(base_dir)

from app.mcp.client import connect, call_tool, disconnect

async def main():
    server_path = os.path.join(base_dir, "mcp", "document_server.py")
    tenant = "test-tenant-123"
    
    # 1. Create a dummy PDF for testing using reportlab
    test_pdf_path = os.path.join(base_dir, "mcp", "sample_policy.pdf")
    from reportlab.pdfgen import canvas
    c = canvas.Canvas(test_pdf_path)
    c.drawString(100, 750, "Employee Leave Policy")
    c.drawString(100, 730, "All employees are entitled to 20 days of paid leave per year.")
    c.drawString(100, 710, "Working hours are from 9 AM to 5 PM, Monday to Friday.")
    c.drawString(100, 690, "Overtime must be pre-approved by your direct manager.")
    c.save()

    # 2. Connect to the Document MCP Server
    await connect(server_path)
    
    print("-" * 40)
    print("Ingesting PDF Document...")
    ingest_res = await call_tool("ingest_document", {"tenant_id": tenant, "file_path": test_pdf_path})
    print(f"Result:\n{ingest_res}\n")
    
    print("-" * 40)
    print("Listing Documents...")
    list_res = await call_tool("list_documents", {"tenant_id": tenant})
    print(f"Result:\n{list_res}\n")
    
    print("-" * 40)
    print("Searching for 'Leave policy'...")
    search1 = await call_tool("search_documents", {"tenant_id": tenant, "query": "Leave policy", "top_k": 2})
    print(f"Result:\n{search1}\n")
    
    print("-" * 40)
    print("Searching for 'Working hours'...")
    search2 = await call_tool("search_documents", {"tenant_id": tenant, "query": "Working hours", "top_k": 2})
    print(f"Result:\n{search2}\n")
    
    print("-" * 40)
    print("Cleaning up (Deleting Document)...")
    del_res = await call_tool("delete_document", {"tenant_id": tenant, "document_name": "sample_policy.pdf"})
    print(f"Result:\n{del_res}\n")
    
    # 3. Disconnect
    await disconnect()
    
    # Clean up local pdf
    if os.path.exists(test_pdf_path):
        os.remove(test_pdf_path)

if __name__ == "__main__":
    asyncio.run(main())
