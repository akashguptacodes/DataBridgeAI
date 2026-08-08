"""
=============================================================================
DataBridgeAI — Health Endpoint
=============================================================================
"""

import time
from fastapi import APIRouter
from app.schemas.common import HealthResponse
from app.config.settings import settings

router = APIRouter()
START_TIME = time.time()

@router.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Basic health check returning system uptime and environment.
    """
    return HealthResponse(
        status="ok",
        service="ai-service",
        version="0.1.0",
        uptime=time.time() - START_TIME,
        environment=settings.NODE_ENV
    )
