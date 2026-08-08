# MCP Client Guide

This folder contains a beginner-friendly MCP Client that connects directly to the Basic MCP Server we built earlier.

## What is an MCP Client?
An MCP Client is the program that **asks** for data. In the real world, the "Client" is usually an AI Copilot (like Claude Desktop). The client connects to a server, reads the available tools, and executes them to accomplish a user's goal.

## MCP Client vs MCP Server
- **MCP Server:** Has access to local files, databases, or logic. It exposes `tools`, `resources`, and `prompts`.
- **MCP Client:** Has no direct access to those files or logic. It connects to the Server and says "Execute the `add` tool for me".

## How Does it Connect?
The client uses a **Transport Layer**. In this example, we use the `stdio` (Standard Input/Output) transport. 
1. The Client spawns the Server as a hidden background process (like running `python basic_server.py`).
2. Instead of printing logs to a screen, the Server prints pure JSON messages to `stdout`.
3. The Client reads those JSON messages. This is why we had to suppress extra logs in the server!

## How Does it Execute a Tool?
1. The Client calls `session.list_tools()`. The server responds with a JSON list of tools and their arguments.
2. The Client decides which tool to run and calls `session.call_tool("add", {"a": 1, "b": 2})`.
3. The Server runs the actual Python code and sends the result back.

## How to Run the Test Script

Navigate to the `apps/ai-service` folder, ensure your virtual environment is active (or use `uv run`), and execute the test script:

```bash
cd apps/ai-service
python -m uv run python app/mcp/test_client.py
```

You should see it connect, list the tools, execute them one by one, and cleanly disconnect!
