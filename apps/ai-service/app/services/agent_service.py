"""
=============================================================================
DataBridgeAI — Agent Service
=============================================================================
"""

from app.logging.logger import logger
from app.graph.graph import compiled_graph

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

    async def run_agent(self, question: str, tenant_id: str) -> dict:
        """
        Invokes the LangGraph state graph.
        """
        initial_state = {
            "question": question,
            "tenant_id": tenant_id,
            "route": "",
            "database_result": None,
            "document_result": None,
            "final_context": {}
        }
        
        final_state = await compiled_graph.ainvoke(initial_state)
        
        return {
            "question": final_state.get("question"),
            "route": final_state.get("route"),
            "answer": final_state.get("final_answer"),
            "chart": final_state.get("chart_result")
        }

agent_service = AgentService()
