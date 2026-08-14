"""
=============================================================================
DataBridgeAI — Request Logging Middleware
=============================================================================
"""

import time
import uuid
import structlog

logger = structlog.get_logger("ai-service.middleware")

class RequestLoggingMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
            
        headers = dict(scope.get("headers", []))
        request_id_bytes = headers.get(b"x-request-id", b"")
        request_id = request_id_bytes.decode("utf-8") if request_id_bytes else str(uuid.uuid4())
        
        client = scope.get("client")
        client_ip = client[0] if client else "unknown"
        
        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(
            request_id=request_id,
            method=scope["method"],
            path=scope["path"],
            client_ip=client_ip
        )
        
        start_time = time.time()
        
        status_code = [500]
        
        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                status_code[0] = message.get("status", 500)
                # Inject request ID into headers
                headers_list = list(message.get("headers", []))
                headers_list.append((b"x-request-id", request_id.encode("utf-8")))
                message["headers"] = headers_list
            await send(message)
            
        try:
            await self.app(scope, receive, send_wrapper)
            process_time_ms = (time.time() - start_time) * 1000
            
            logger.info(
                "Request completed",
                status_code=status_code[0],
                duration_ms=round(process_time_ms, 2)
            )
        except Exception as e:
            process_time_ms = (time.time() - start_time) * 1000
            logger.exception(
                "Request failed with unhandled exception",
                duration_ms=round(process_time_ms, 2)
            )
            raise e
