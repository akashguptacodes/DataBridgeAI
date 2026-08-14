import sys
import logging
import warnings
from fastmcp import FastMCP
import database_tools

def _enforce_tenant(tenant_id: str):
    try:
        from app.middleware.mcp_auth import current_tenant_id
        enforced = current_tenant_id.get(None)
        if enforced and enforced != tenant_id:
            raise ValueError(f"Unauthorized: API Key is not authorized for tenant {tenant_id}")
    except ImportError:
        pass # If we run via pure stdio without the app context, allow it.

warnings.filterwarnings("ignore")

# Configure simple logging to stderr (to prevent corrupting the MCP stdio stream)
logging.basicConfig(level=logging.ERROR, stream=sys.stderr, format="%(levelname)s: %(message)s")
logger = logging.getLogger("mcp_server")

# 1. Create the FastMCP Server
mcp = FastMCP("Database MCP Server", log_level="ERROR")

# Test DB Connection on startup
try:
    from db import get_connection
    conn = get_connection()
    conn.close()
    print("Database Connected", file=sys.stderr)
except Exception as e:
    print(f"Failed to connect to database: {e}", file=sys.stderr)

# 2. Expose Database Tools

@mcp.tool()
def list_tables(tenant_id: str) -> str:
    """Returns a list of all public tables in the database for the current tenant."""
    _enforce_tenant(tenant_id)
    return database_tools.list_tables(tenant_id)

@mcp.tool()
def describe_table(tenant_id: str, table_name: str) -> str:
    """Returns the schema (columns, data types, nullable) of a specific table."""
    _enforce_tenant(tenant_id)
    return database_tools.describe_table(tenant_id, table_name)

@mcp.tool()
def execute_query(tenant_id: str, sql: str) -> str:
    """Executes a SELECT query and returns the results as JSON."""
    _enforce_tenant(tenant_id)
    return database_tools.execute_query(tenant_id, sql)

@mcp.tool()
def get_prompt_instructions(tenant_id: str) -> str:
    """Returns database-specific prompting rules."""
    _enforce_tenant(tenant_id)
    return database_tools.get_prompt_instructions(tenant_id)

if __name__ == "__main__":
    try:
        mcp.run()
    except Exception as e:
        logger.error(f"Error running server: {e}")
