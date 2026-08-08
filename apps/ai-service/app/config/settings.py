"""
=============================================================================
DataBridgeAI — Configuration Settings
=============================================================================

Purpose: Securely loads environment variables into typed Python objects using
pydantic-settings. Fails fast if required variables are missing.
=============================================================================
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    # Server config
    HOST: str = Field(default="0.0.0.0")
    PORT: int = Field(default=8000)
    NODE_ENV: str = Field(default="development")
    LOG_LEVEL: str = Field(default="INFO")

    # API Keys (Not validated as strict required yet per instructions)
    OPENAI_API_KEY: str | None = None
    GEMINI_API_KEY: str | None = None

    # Microservice URLs
    MCP_SERVER_URL: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
