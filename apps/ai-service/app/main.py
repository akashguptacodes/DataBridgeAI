"""
=============================================================================
DataBridgeAI — AI Service Entrypoint (main.py)
=============================================================================
"""


from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import settings
from app.logging.logger import setup_logging, logger
from app.middleware.request_logging import RequestLoggingMiddleware
from app.middleware.exceptions import setup_exception_handlers
from app.middleware.mcp_auth import MCPAuthMiddleware
from app.clients.http_client import HttpClient
from app.api.v1.router import v1_router

import sys
import os

# Add mcp directory to sys.path so the mcp servers can import local files (e.g. database_tools)
mcp_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "mcp"))
if mcp_path not in sys.path:
    sys.path.insert(0, mcp_path)

# Import MCP Servers
from database_server import mcp as db_mcp
from chart_server import mcp as chart_mcp
from document_server import mcp as doc_mcp

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup Events
    setup_logging()
    logger.info("Starting AI Service", env=settings.NODE_ENV, port=settings.PORT)
    
    # Initialize global HTTP Client
    HttpClient.get_client()
    
    yield
    
    # Shutdown Events
    logger.info("Shutting down AI Service")
    await HttpClient.close()

# Initialize FastAPI app
app = FastAPI(
    title="DataBridgeAI AI Service",
    description="Python microservice handling LangGraph, Tools, and MCP integration.",
    version="0.1.0",
    lifespan=lifespan
)

# 1. Global Middlewares (Order matters!)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(MCPAuthMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Should be restricted in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Setup Exception Handlers
setup_exception_handlers(app)

# 3. Mount MCP SSE Servers
app.mount("/mcp/database", db_mcp.http_app(transport="sse"))
app.mount("/mcp/charts", chart_mcp.http_app(transport="sse"))
app.mount("/mcp/documents", doc_mcp.http_app(transport="sse"))

# 3. Register Routers
app.include_router(v1_router, prefix="/api/v1")

if __name__ == "__main__":
    import uvicorn
    # When running directly, use settings for host/port
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
