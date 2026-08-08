"""
=============================================================================
DataBridgeAI — HTTP Client
=============================================================================
"""

import httpx
from typing import Optional

class HttpClient:
    """
    Singleton wrapper around httpx.AsyncClient to ensure connection pooling
    is reused across the application lifecycle.
    """
    client: Optional[httpx.AsyncClient] = None

    @classmethod
    def get_client(cls) -> httpx.AsyncClient:
        if cls.client is None:
            # Default configuration for cross-service calls
            timeout = httpx.Timeout(10.0, connect=5.0)
            cls.client = httpx.AsyncClient(timeout=timeout)
        return cls.client

    @classmethod
    async def close(cls):
        if cls.client is not None:
            await cls.client.aclose()
            cls.client = None
