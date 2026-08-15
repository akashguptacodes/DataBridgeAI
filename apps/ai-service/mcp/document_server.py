import sys
import logging
import warnings
from fastmcp import FastMCP
import document_tools

def _enforce_user(user_id: str):
    try:
        from app.middleware.mcp_auth import current_user_id
        enforced = current_user_id.get(None)
        if enforced and enforced != user_id:
            raise ValueError(f"Unauthorized: API Key is not authorized for user {user_id}")
    except ImportError:
        pass # If we run via pure stdio without the app context, allow it.

warnings.filterwarnings("ignore")

# Configure simple logging to stderr
logging.basicConfig(level=logging.ERROR, stream=sys.stderr, format="%(levelname)s: %(message)s")
logger = logging.getLogger("mcp_server")

# Create the FastMCP Server
mcp = FastMCP("Document RAG MCP Server", log_level="ERROR")

@mcp.tool()
def ingest_document(user_id: str, file_path: str) -> str:
    """Ingests a document (PDF, TXT, DOCX) into the vector database for a user."""
    _enforce_user(user_id)
    return document_tools.ingest_document(user_id, file_path)

@mcp.tool()
def search_documents(user_id: str, query: str, top_k: int = 3) -> str:
    """Searches the user's documents for the given query and returns relevant chunks."""
    _enforce_user(user_id)
    return document_tools.search_documents(user_id, query, top_k)

@mcp.tool()
def list_documents(user_id: str) -> str:
    """Lists all documents uploaded by the user."""
    _enforce_user(user_id)
    return document_tools.list_documents(user_id)

@mcp.tool()
def delete_document(user_id: str, document_name: str) -> str:
    """Deletes a specific document from the user's vector database."""
    _enforce_user(user_id)
    return document_tools.delete_document(user_id, document_name)

if __name__ == "__main__":
    try:
        mcp.run()
    except Exception as e:
        logger.error(f"Error running server: {e}")
