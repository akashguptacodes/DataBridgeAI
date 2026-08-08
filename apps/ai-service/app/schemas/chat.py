"""
=============================================================================
DataBridgeAI — Chat Schemas
=============================================================================
"""

from pydantic import BaseModel
from typing import List, Optional

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    session_id: str
    tenant_id: str
    messages: List[Message]
    tools_enabled: bool = True

class ChatResponse(BaseModel):
    success: bool = True
    message: Message
    token_usage: Optional[int] = None
    execution_time_ms: Optional[int] = None
