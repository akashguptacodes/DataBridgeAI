"""
=============================================================================
DataBridgeAI — Prompt Service
=============================================================================
"""

class PromptService:
    """
    Handles dynamic prompt construction.
    Loads templates and injects user-specific context.
    """

    def get_system_prompt(self, user_id: str) -> str:
        # In the future, this might read from a file or a database
        return f"You are a helpful assistant for user {user_id}."

prompt_service = PromptService()
