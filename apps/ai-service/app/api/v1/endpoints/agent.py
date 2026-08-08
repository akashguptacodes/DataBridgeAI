"""
=============================================================================
DataBridgeAI — Agent Management Endpoint
=============================================================================
"""

from fastapi import APIRouter
from app.services.agent_service import agent_service

router = APIRouter()

@router.get("/agent/status")
async def get_status():
    """
    Returns the current status and loaded tools of the agent ecosystem.
    """
    return await agent_service.get_agent_status()
