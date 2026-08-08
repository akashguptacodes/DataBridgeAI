"""
=============================================================================
DataBridgeAI — Chat Endpoint
=============================================================================
"""

from fastapi import APIRouter
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import chat_service

router = APIRouter()

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """
    Receives chat messages and orchestrates AI response generation.
    """
    return await chat_service.process_chat(request)
