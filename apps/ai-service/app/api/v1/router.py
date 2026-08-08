"""
=============================================================================
DataBridgeAI — V1 API Router
=============================================================================
"""

from fastapi import APIRouter
from app.api.v1.endpoints import health, chat, agent

v1_router = APIRouter()

v1_router.include_router(health.router, tags=["Health"])
v1_router.include_router(chat.router, tags=["Chat"])
v1_router.include_router(agent.router, tags=["Agent"])
