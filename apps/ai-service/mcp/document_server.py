import sys
import logging
import warnings
from fastmcp import FastMCP
import document_tools

def _enforce_tenant(tenant_id: str):
    try:
        from app.middleware.mcp_auth import current_tenant_id
        enforced = current_tenant_id.get(None)
        if enforced and enforced != tenant_id:
            raise ValueError(f"Unauthorized: API Key is not authorized for tenant {tenant_id}")
    except ImportError:
        pass # If we run via pure stdio without the app context, allow it.

warnings.filterwarnings("ignore")

# Configure simple logging to stderr
logging.basicConfig(level=logging.ERROR, stream=sys.stderr, format="%(levelname)s: %(message)s")
logger = logging.getLogger("mcp_server")

# Create the FastMCP Server
mcp = FastMCP("Document RAG MCP Server", log_level="ERROR")

@mcp.tool()
def ingest_document(tenant_id: str, file_path: str) -> str:
    """Ingests a document (PDF, TXT, DOCX) into the vector database for a tenant."""
    _enforce_tenant(tenant_id)
    return document_tools.ingest_document(tenant_id, file_path)

@mcp.tool()
def search_documents(tenant_id: str, query: str, top_k: int = 3) -> str:
    """Searches the tenant's documents for the given query and returns relevant chunks."""
    _enforce_tenant(tenant_id)
    return document_tools.search_documents(tenant_id, query, top_k)

@mcp.tool()
def list_documents(tenant_id: str) -> str:
    """Lists all documents uploaded by the tenant."""
    _enforce_tenant(tenant_id)
    return document_tools.list_documents(tenant_id)

@mcp.tool()
def delete_document(tenant_id: str, document_name: str) -> str:
    """Deletes a specific document from the tenant's vector database."""
    _enforce_tenant(tenant_id)
    return document_tools.delete_document(tenant_id, document_name)

if __name__ == "__main__":
    try:
        mcp.run()
    except Exception as e:
        logger.error(f"Error running server: {e}")
