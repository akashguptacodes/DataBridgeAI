import os
import httpx
import contextvars
import logging

logger = logging.getLogger(__name__)
file_handler = logging.FileHandler("mcp_auth_debug.log")
logger.addHandler(file_handler)
logger.setLevel(logging.DEBUG)

# Context variable to enforce tenant isolation on external HTTP requests
current_tenant_id = contextvars.ContextVar("current_tenant_id", default=None)

class MCPAuthMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http" and scope["path"].startswith("/mcp/"):
            headers = dict(scope.get("headers", []))
            auth_header = headers.get(b"authorization", b"").decode("utf-8")
            
            logger.info(f"Incoming request: {scope['method']} {scope['path']}")
            logger.info(f"Auth header present: {bool(auth_header)}")
            
            if not auth_header or not auth_header.startswith("Bearer "):
                logger.warning(f"Unauthorized access attempt (Missing Token) on {scope['path']}")
                await self.send_401(send)
                return
                
            api_key = auth_header.split(" ")[1]
            backend_url = os.getenv("BACKEND_URL", "http://localhost:5000")
            verify_endpoint = f"{backend_url}/api/v1/developer/verify"
            
            try:
                logger.info(f"Verifying token with backend: {verify_endpoint}")
                async with httpx.AsyncClient() as client:
                    resp = await client.post(verify_endpoint, json={"apiKey": api_key}, timeout=30.0)
                    logger.info(f"Backend returned status: {resp.status_code}")
                    if resp.status_code != 200:
                        logger.warning(f"Unauthorized access attempt (Invalid Token). Backend said: {resp.text}")
                        await self.send_401(send)
                        return
                    
                    data = resp.json()
                    tenant_id = data.get("tenant_id")
                    
                    # Set the context var for the duration of this request
                    token = current_tenant_id.set(tenant_id)
                    try:
                        await self.app(scope, receive, send)
                        return
                    finally:
                        current_tenant_id.reset(token)
                        
            except Exception as e:
                logger.error(f"Failed to verify API key with backend: {e}")
                await self.send_500(send)
                return
                
        # Non-MCP routes or pass-through
        await self.app(scope, receive, send)

    async def send_401(self, send):
        await send({
            "type": "http.response.start",
            "status": 401,
            "headers": [(b"content-type", b"text/plain")],
        })
        await send({
            "type": "http.response.body",
            "body": b"Unauthorized",
        })

    async def send_500(self, send):
        await send({
            "type": "http.response.start",
            "status": 500,
            "headers": [(b"content-type", b"text/plain")],
        })
        await send({
            "type": "http.response.body",
            "body": b"Internal Server Error",
        })
