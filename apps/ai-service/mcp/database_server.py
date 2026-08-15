import sys
import logging
import warnings
from fastmcp import FastMCP
import database_tools

def _enforce_user(user_id: str):
    try:
        from app.middleware.mcp_auth import current_user_id
        enforced = current_user_id.get(None)
        if enforced and enforced != user_id:
            raise ValueError(f"Unauthorized: API Key is not authorized for user {user_id}")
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
def list_tables(user_id: str) -> str:
    """Returns a list of all public tables in the database for the current user."""
    _enforce_user(user_id)
    return database_tools.list_tables(user_id)

@mcp.tool()
def describe_table(user_id: str, table_name: str) -> str:
    """Returns the schema (columns, data types, nullable) of a specific table."""
    _enforce_user(user_id)
    return database_tools.describe_table(user_id, table_name)

@mcp.tool()
def execute_query(user_id: str, sql: str) -> str:
    """Executes a SELECT query and returns the results as JSON."""
    _enforce_user(user_id)
    return database_tools.execute_query(user_id, sql)

@mcp.tool()
def get_prompt_instructions(user_id: str) -> str:
    """Returns database-specific prompting rules."""
    _enforce_user(user_id)
    return database_tools.get_prompt_instructions(user_id)

if __name__ == "__main__":
    try:
        mcp.run()
    except Exception as e:
        logger.error(f"Error running server: {e}")
