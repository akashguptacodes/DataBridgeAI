"""
=============================================================================
DataBridgeAI — Structlog Logger
=============================================================================

Purpose: Provides structured JSON logging in production and colorized logs
in development for better observability.
=============================================================================
"""

import logging
import structlog
import sys
from app.config.settings import settings

def setup_logging():
    """
    Configures structlog to output JSON in production and readable text locally.
    """
    log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)
    
    # Configure standard logging to pass through structlog
    logging.basicConfig(
        format="%(message)s",
        stream=sys.stdout,
        level=log_level,
    )

    processors = [
        structlog.stdlib.add_log_level,
        structlog.stdlib.add_logger_name,
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
    ]

    if settings.NODE_ENV == "production":
        processors.append(structlog.processors.JSONRenderer())
    else:
        processors.append(structlog.dev.ConsoleRenderer(colors=True))

    structlog.configure(
        processors=processors,
        context_class=dict,
        logger_factory=structlog.stdlib.LoggerFactory(),
        wrapper_class=structlog.stdlib.BoundLogger,
        cache_logger_on_first_use=True,
    )

# Reusable logger instance
logger = structlog.get_logger("ai-service")
