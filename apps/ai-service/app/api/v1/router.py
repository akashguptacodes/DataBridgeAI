"""
=============================================================================
DataBridgeAI — V1 API Router
=============================================================================
"""

from fastapi import APIRouter
from app.api.v1.endpoints import health, chat, agent, documents

v1_router = APIRouter()

v1_router.include_router(health.router, tags=["Health"])
v1_router.include_router(chat.router, tags=["Chat"])
v1_router.include_router(agent.router, tags=["Agent"])
v1_router.include_router(documents.router, prefix="/documents", tags=["Documents"])
