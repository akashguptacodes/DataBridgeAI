"""
=============================================================================
DataBridgeAI — Request Logging Middleware
=============================================================================
"""

import time
import uuid
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
import structlog

logger = structlog.get_logger("ai-service.middleware")

class RequestLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
        
        # Bind request_id to the structlog context for this request
        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(
            request_id=request_id,
            method=request.method,
            path=request.url.path,
            client_ip=request.client.host if request.client else "unknown"
        )

        start_time = time.time()
        
        try:
            response = await call_next(request)
            process_time_ms = (time.time() - start_time) * 1000
            
            logger.info(
                "Request completed",
                status_code=response.status_code,
                duration_ms=round(process_time_ms, 2)
            )
            
            # Inject request ID into response
            response.headers["X-Request-ID"] = request_id
            return response
            
        except Exception as e:
            process_time_ms = (time.time() - start_time) * 1000
            logger.exception(
                "Request failed with unhandled exception",
                duration_ms=round(process_time_ms, 2)
            )
            raise e
