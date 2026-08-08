"""
=============================================================================
DataBridgeAI — Agent Service
=============================================================================
"""

from app.logging.logger import logger

class AgentService:
    """
    Manages agent lifecycle, tool binding, and LangGraph state.
    """

    async def get_agent_status(self) -> dict:
        logger.debug("Fetching agent status")
        return {
            "status": "idle",
            "active_tools": []
        }

agent_service = AgentService()
