"""
=============================================================================
DataBridgeAI — Prompt Service
=============================================================================
"""

class PromptService:
    """
    Handles dynamic prompt construction.
    Loads templates and injects tenant-specific context.
    """

    def get_system_prompt(self, tenant_id: str) -> str:
        # In the future, this might read from a file or a database
        return f"You are a helpful assistant for tenant {tenant_id}."

prompt_service = PromptService()
