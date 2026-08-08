"""
=============================================================================
DataBridgeAI — Base Agent
=============================================================================
"""

from abc import ABC, abstractmethod
from typing import AsyncGenerator, Any

class BaseAgent(ABC):
    """
    Abstract base class for all AI Agents (e.g., DataAgent, ChatAgent).
    Enforces a standard interface for invoking or streaming agent responses.
    """

    @abstractmethod
    async def invoke(self, payload: dict) -> dict:
        """
        Executes the agent synchronously (waits for full response).
        """
        pass

    @abstractmethod
    async def stream(self, payload: dict) -> AsyncGenerator[Any, None]:
        """
        Executes the agent asynchronously, yielding chunks (e.g. SSE streaming).
        """
        pass
