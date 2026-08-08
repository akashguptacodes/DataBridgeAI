# AI Service Architecture

The AI Service is built as a standalone microservice using **Python 3.12** and **FastAPI**.

## Why a separate microservice?
While the Node.js/Express backend handles traditional CRUD operations, authentication, billing, and strict relational data access, the AI service is optimized for entirely different workloads:

1. **Python Ecosystem:** LangGraph, LangChain, and official SDKs (OpenAI, Anthropic) are inherently Python-first. Trying to build complex AI orchestration in Node.js creates friction.
2. **Compute Isolation:** LLM parsing, prompt construction, and long-running agent loops (e.g. iterating on an error to fix a SQL query) require different horizontal scaling profiles than rapid HTTP CRUD requests.
3. **Decoupling:** If the AI service crashes due to an out-of-memory error from processing massive context windows, the main application (and the user's ability to navigate the app) remains unaffected.

## The Clean Architecture Approach
The codebase enforces strict boundaries:
- **`app/api/`**: Only handles HTTP parsing and FastAPI routers.
- **`app/services/`**: The business logic orchestration layer. It bridges the HTTP layer with the underlying AI agents.
- **`app/agents/`**: The core execution engine. Here, LangGraph will be initialized to handle cyclic thinking graphs.
- **`app/mcp/`**: Model Context Protocol integration. This layer allows our agents to fetch real-time schemas and execute queries against the user's specific database securely.

## Request Flow
1. Node backend validates the user and JWT.
2. Node proxies the prompt to `POST ai-service/api/v1/chat`.
3. `chat.py` parses the `ChatRequest` (which includes `tenant_id` and `session_id`).
4. `ChatService` invokes the `AgentService`.
5. The LangGraph agent runs, conditionally invoking MCP Tools to query the tenant's DB.
6. A structured `ChatResponse` is returned.
