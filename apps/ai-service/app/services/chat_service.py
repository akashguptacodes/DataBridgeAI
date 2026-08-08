"""
=============================================================================
DataBridgeAI — Chat Service
=============================================================================
"""

from app.schemas.chat import ChatRequest, ChatResponse, Message
from app.logging.logger import logger

class ChatService:
    """
    Orchestrates the chat request lifecycle.
    Decides which agent to invoke based on the request context.
    """

    async def process_chat(self, request: ChatRequest) -> ChatResponse:
        logger.info(f"Processing chat for tenant {request.tenant_id}")
        
        # Placeholder for LangGraph Agent execution
        dummy_message = Message(
            role="assistant",
            content="This is a placeholder response from the Python AI Service."
        )
        
        return ChatResponse(
            success=True,
            message=dummy_message,
            token_usage=42,
            execution_time_ms=150
        )

chat_service = ChatService()
