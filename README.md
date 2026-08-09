<!-- ===========================================================================
  DataBridgeAI — README
  Purpose: Primary entry point for developers, stakeholders, and contributors.
  Provides project vision, architecture, setup instructions, and conventions.
=========================================================================== -->

<div align="center">

# 🌉 DataBridgeAI

### Enterprise-Grade Multi-Tenant AI Analytics Platform

*Connect your data. Ask questions. Get answers.*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org)
[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://python.org)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org)

</div>

---

## 📌 Project Vision

DataBridgeAI is an **enterprise SaaS platform** that gives every company its own AI-powered analytics workspace.

Instead of switching between ChatGPT, database dashboards, and spreadsheets — employees open their company's dedicated subdomain and ask questions in natural language:

> *"What were our top sales last month?"*

The AI uses **MCP (Model Context Protocol) Servers** to securely retrieve data from the company's own databases, filesystems, and connected services — without the frontend ever touching raw data.

```
company1.databridgeai.com  →  Dashboard, AI Chat, Team Management, Audit Logs
company2.databridgeai.com  →  Isolated tenant with its own data and config
```

---

## 🏗️ Architecture

```text
Next.js Frontend (UI & Chat Interface)
       ↓
Node.js/Express Backend (API Gateway)
       ↓
Python FastAPI AI Service (Endpoint: /api/v1/agent/run)
       ↓
LangGraph Agent (Orchestration & State Management)
       ↓
MCP Client (stdio transport)
       ↓
┌────────────────────────────────────────────────────────┐
│                      MCP Servers                       │
│ - Database MCP (SQL Generation & Execution)            │
│ - Document RAG MCP (Semantic Search)                   │
│ - Chart MCP (Matplotlib Visualization)                 │
└────────────────────────────────────────────────────────┘
       ↓
Results (Data, Text, Chart paths) fetched into Graph State
       ↓
Gemini LLM (Synthesizes Final Answer)
       ↓
Node.js/Express Backend (Formats Chart Path)
       ↓
Next.js Frontend (Renders Text & Chart Image)
```

### Document Upload Flow
```text
Frontend (File Input)
       ↓
Express Backend (Multer Temp Storage)
       ↓
Python AI Service (/ingest)
       ↓
MCP Client
       ↓
Document RAG MCP (Text Extraction, Chunking, Embedding)
       ↓
Qdrant Vector Database
```
**Why process documents in the AI Service/MCP?**
The Express backend acts solely as an API gateway. Document processing (PDF parsing, text chunking, and embedding generation) is computationally intensive and intrinsically tied to the AI pipeline. By delegating this to the Document RAG MCP, we keep the Node.js event loop unblocked and centralize our AI logic.

### Chat Persistence & Isolation
```text
User  →  Conversation  →  Messages  →  AI Service  →  LangGraph  →  MCP
```
- **Conversation & Message Models**: Chat history is persisted in PostgreSQL using Prisma. 
- **Tenant Isolation**: Every Conversation is strictly bound to a `tenantId` and `userId`.
- **Flow**: When a user sends a message, the Express backend saves the USER message, forwards the query to the Python AI service, and then saves the ASSISTANT message (including serialized chart references) before returning the response. The AI Service remains completely stateless, leaving Express responsible for all state and auth.

### Tenant Isolation Security
```text
Request → Authentication → Current User → Current Tenant → Tenant-scoped operation → Database / RAG / AI
```
Tenant IDs are strictly derived from the authenticated session (via backend headers, JWTs, or cookies). The backend never trusts a `tenant_id` provided in a frontend request body or query parameter. 
- **Database MCP**: Fetches the specific tenant's database connection dynamically from the backend context, ensuring isolated analytic queries. 
- **Document RAG MCP**: Scopes vector searches entirely to the `tenant_id` securely injected by the backend.

**Key Principles:**
- The frontend **never** communicates directly with databases
- Express acts strictly as a secure gateway, not containing AI logic
- All AI communication flows through the dedicated Python AI Service
- Multi-tenancy is enforced at every layer
- MCP Servers provide secure, sandboxed data access (e.g. Chart MCP cannot access DB)

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js, React, TailwindCSS, shadcn/ui |
| **Backend** | Node.js, Express |
| **AI Service** | Python 3.12, FastAPI, LangGraph, LangChain, FastMCP |
| **Database** | PostgreSQL |
| **ORM** | Prisma |
| **Cache** | Redis |
| **Auth** | JWT |
| **Deployment** | Docker, Docker Compose, Nginx |
| **Language** | JavaScript (ES2022+) for Node.js, Python 3.12 for AI |

---

## 📁 Folder Structure

```
DataBridgeAI/
│
├── apps/
│   ├── frontend/          # Next.js web application
│   ├── backend/           # Node.js/Express API server
│   └── ai-service/        # Python FastAPI AI service
│
├── packages/
│   ├── shared-types/      # Cross-service type definitions (JSDoc)
│   ├── shared-config/     # Environment and app configuration
│   └── shared-utils/      # Shared utility functions
│
├── infrastructure/
│   ├── docker/            # Per-service Dockerfiles
│   ├── nginx/             # Reverse proxy configuration
│   └── scripts/           # DevOps automation scripts
│
├── docs/                  # Architecture, guides, standards
│   ├── architecture/
│   ├── api/
│   └── deployment/
│
├── .github/
│   └── workflows/         # CI/CD pipeline definitions
│
├── docker-compose.yml     # Multi-service orchestration
├── .env.example           # Environment variable template
├── .gitignore
└── README.md
```

---

## 🚀 Development Setup

### Prerequisites

- **Node.js** >= 20.x
- **Python** >= 3.12
- **PostgreSQL** >= 15
- **Redis** >= 7
- **Docker** & **Docker Compose** (optional, for containerized dev)

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-org/DataBridgeAI.git
cd DataBridgeAI

# 2. Copy environment variables
cp .env.example .env

# 3. Install frontend dependencies
cd apps/frontend && npm install

# 4. Install backend dependencies
cd ../backend && npm install

# 5. Install AI service dependencies
cd ../ai-service && pip install -r requirements.txt

# 6. Start all services (when Docker is configured)
docker-compose up -d
```

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Multi-Tenant Architecture** | Subdomain-based isolation per company |
| **AI Chat Interface** | Natural language queries against company data |
| **MCP Integration** | Secure data retrieval via Model Context Protocol |
| **Dashboard** | Real-time analytics and visualizations |
| **Team Management** | Invite members, assign roles, manage permissions |
| **Audit Logs** | Complete trail of all user and AI actions |
| **Document Upload** | Upload and query documents with AI |
| **Database Integration** | Connect company databases securely |
| **AI Configuration** | Per-tenant model selection and behavior tuning |
| **Billing** | Usage-based billing with plan management |

---

## 📐 Coding Standards

- **JavaScript** — ES2022+ with JSDoc type annotations
- **Python** — PEP 8 with type hints (Python 3.12)
- **Max file length** — 200 lines
- **Architecture** — Clean Architecture + SOLID principles
- **Naming** — camelCase (JS), snake_case (Python)
- **Imports** — Path aliases (`@/components`, `@/services`)
- **Comments** — Every file explains why it exists
- **No placeholder files** — Every file serves a purpose

---

## 🗺️ Future Roadmap

| Phase | Milestone |
|-------|-----------|
| **Phase 1** | Project foundation, folder structure, documentation |
| **Phase 2** | Authentication, multi-tenant middleware, database schema |
| **Phase 3** | Core dashboard, team management, settings |
| **Phase 4** | AI Chat, LangGraph agent, MCP server integration |
| **Phase 5** | Document upload, database connector, audit logging |
| **Phase 6** | Billing, usage tracking, plan management |
| **Phase 7** | Production deployment, monitoring, scaling |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Follow the [Coding Standards](docs/CodingStandards.md)
4. Commit with conventional commits (`feat:`, `fix:`, `docs:`)
5. Push and open a Pull Request
6. Ensure CI passes before requesting review

See [Contributing Guide](docs/deployment/Contributing.md) for full details.

---

## 📄 License

This project is licensed under the **MIT License**.

---

<div align="center">
  <strong>Built with ❤️ for the enterprise AI future</strong>
</div>
