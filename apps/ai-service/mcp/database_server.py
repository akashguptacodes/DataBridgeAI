import sys
import logging
import warnings
from fastmcp import FastMCP
import database_tools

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
def list_tables() -> str:
    """Returns a list of all public tables in the database."""
    return database_tools.list_tables()

@mcp.tool()
def describe_table(table_name: str) -> str:
    """Returns the schema (columns, data types, nullable) of a specific table."""
    return database_tools.describe_table(table_name)

@mcp.tool()
def execute_query(sql: str) -> str:
    """Executes a SELECT query and returns the results as JSON."""
    return database_tools.execute_query(sql)

if __name__ == "__main__":
    try:
        mcp.run()
    except Exception as e:
        logger.error(f"Error running server: {e}")
