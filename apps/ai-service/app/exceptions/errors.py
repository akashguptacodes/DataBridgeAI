"""
=============================================================================
DataBridgeAI — Custom Exceptions
=============================================================================
"""

class AppException(Exception):
    """Base exception for all known application errors."""
    def __init__(self, message: str, status_code: int = 500, details: dict | None = None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.details = details or {}

class ValidationException(AppException):
    """Thrown when business validation fails (outside of Pydantic)."""
    def __init__(self, message: str, details: dict | None = None):
        super().__init__(message, status_code=400, details=details)

class AIServiceException(AppException):
    """Thrown when an external AI provider (OpenAI, Gemini) fails."""
    def __init__(self, message: str, details: dict | None = None):
        super().__init__(message, status_code=502, details=details)
