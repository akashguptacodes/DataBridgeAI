import json
from fastmcp import FastMCP
from chart_tools import generate_chart as _generate_chart

mcp = FastMCP("Chart MCP Server")

@mcp.tool(name="generate_chart")
def create_chart(chart_type: str, title: str, data: list, x_column: str, y_column: str) -> str:
    """
    Generates a chart (bar, line, pie) from structured data.
    Saves the image locally and returns the path.
    """
    res = _generate_chart(chart_type, title, data, x_column, y_column)
    return json.dumps(res)

if __name__ == "__main__":
    mcp.run(transport="stdio")
