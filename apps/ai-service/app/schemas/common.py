"""
=============================================================================
DataBridgeAI — Common Schemas
=============================================================================
"""

from pydantic import BaseModel
from typing import Any, Dict

class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    uptime: float
    environment: str

class ErrorDetail(BaseModel):
    message: str
    details: Dict[str, Any] | list = {}

class ErrorResponse(BaseModel):
    success: bool = False
    error: ErrorDetail
