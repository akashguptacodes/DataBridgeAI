import sys
import logging
import warnings
from fastmcp import FastMCP
import tools

# Suppress warnings that might corrupt stdio
warnings.filterwarnings("ignore")

# Configure simple logging to strictly use stderr
logging.basicConfig(level=logging.ERROR, stream=sys.stderr, format="%(levelname)s: %(message)s")
logger = logging.getLogger("mcp_server")

# 1. Create the FastMCP Server
mcp = FastMCP("Enterprise Basic MCP Server", log_level="ERROR")
logger.error("Server started: Enterprise Basic MCP Server")

# ---------------------------------------------------------------------------
# TOOLS: Functions the AI can execute
# ---------------------------------------------------------------------------

@mcp.tool()
def ping() -> str:
    """Returns a simple Pong response."""
    logger.info("Tool executed: ping")
    return tools.ping()

@mcp.tool()
def echo(message: str) -> str:
    """Echoes back the provided message."""
    logger.info(f"Tool executed: echo with message='{message}'")
    return tools.echo(message)

@mcp.tool()
def add(a: int, b: int) -> int:
    """Adds two numbers together."""
    logger.info(f"Tool executed: add({a}, {b})")
    return tools.add(a, b)

@mcp.tool()
def current_time() -> str:
    """Returns the current UTC time."""
    logger.info("Tool executed: current_time")
    return tools.current_time()

@mcp.tool()
def random_number(min_val: int, max_val: int) -> int:
    """Generates a random integer between min_val and max_val."""
    logger.info(f"Tool executed: random_number({min_val}, {max_val})")
    return tools.random_number(min_val, max_val)

# ---------------------------------------------------------------------------
# RESOURCES: Static data the AI can read
# ---------------------------------------------------------------------------

@mcp.resource("config://server")
def server_config() -> str:
    """Returns the server configuration."""
    logger.info("Resource accessed: config://server")
    return (
        "Server Name: Enterprise Basic MCP Server\n"
        "Version: 1.0\n"
        "Available Tools: ping, echo, add, current_time, random_number"
    )

# ---------------------------------------------------------------------------
# PROMPTS: Reusable prompt templates
# ---------------------------------------------------------------------------

@mcp.prompt()
def greeting(username: str) -> str:
    """A professional greeting for the user."""
    logger.info(f"Prompt accessed: greeting for {username}")
    return f"Hello {username}, I am your Enterprise AI Copilot. How may I assist you with your data today?"

# ---------------------------------------------------------------------------
# RUN SERVER
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    try:
        mcp.run()
    except Exception as e:
        logger.error(f"Error running MCP server: {e}")
