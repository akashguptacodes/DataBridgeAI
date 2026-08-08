# AI Service Folder Structure

```text
apps/ai-service/
├── app/
│   ├── agents/          # Abstract classes and LangGraph agent implementations
│   ├── api/             # FastAPI routers and HTTP endpoints (v1)
│   ├── clients/         # HTTP Clients and 3rd party API wrappers (OpenAI, Anthropic)
│   ├── config/          # Pydantic settings loading from .env
│   ├── exceptions/      # Custom Exception classes
│   ├── graph/           # LangGraph State definitions and node functions
│   ├── logging/         # Structlog configuration
│   ├── mcp/
│   │   ├── clients/     # Code to connect to external MCP servers
│   │   └── servers/     # Internal MCP servers (if we host them)
│   ├── memory/          # Checkpointing (Postgres/Redis) for LangGraph state persistence
│   ├── middleware/      # FastAPI Middlewares (Request ID, Logging, Error handling)
│   ├── prompts/         # Version-controlled markdown/txt prompt templates
│   ├── schemas/         # Pydantic models (Input/Output validation)
│   ├── services/        # Orchestration layer
│   ├── tools/           # Custom Python tools the agents can invoke
│   └── main.py          # FastAPI application entrypoint
├── docs/                # Component specific documentation
├── pyproject.toml       # Python dependencies (managed by uv)
└── README.md
```
