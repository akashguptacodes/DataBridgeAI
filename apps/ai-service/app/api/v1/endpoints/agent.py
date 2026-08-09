"""
=============================================================================
DataBridgeAI — Agent Management Endpoint
=============================================================================
"""

from fastapi import APIRouter
from pydantic import BaseModel
from app.services.agent_service import agent_service

router = APIRouter()

@router.get("/agent/status")
async def get_status():
    """
    Returns the current status and loaded tools of the agent ecosystem.
    """
    return await agent_service.get_agent_status()

class RunAgentRequest(BaseModel):
    question: str
    tenant_id: str

@router.post("/agent/run")
async def run_agent(req: RunAgentRequest):
    """
    Executes the AI orchestration LangGraph using MCP servers.
    """
    return await agent_service.run_agent(req.question, req.tenant_id)
