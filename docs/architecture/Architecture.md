# Architecture

## Overview

DataBridgeAI is a **multi-tenant AI analytics platform** that enables companies to query their own data using natural language. The architecture follows **Clean Architecture** principles with clear service boundaries and unidirectional data flow.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│                                                             │
│   company1.databridgeai.com    company2.databridgeai.com    │
│          ↓                            ↓                     │
│   ┌─────────────────────────────────────────┐               │
│   │           Nginx Reverse Proxy           │               │
│   │   (SSL, subdomain routing, rate limit)  │               │
│   └──────────────────┬──────────────────────┘               │
└──────────────────────┼──────────────────────────────────────┘
                       ↓
┌──────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                        │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │   Next.js    │  │   Express    │  │  FastAPI           │  │
│  │   Frontend   │──│   Backend    │──│  AI Service        │  │
│  │   (Port 3000)│  │   (Port 4000)│  │  (Port 8000)      │  │
│  └──────────────┘  └──────┬───────┘  └────────┬──────────┘  │
│                           │                    │             │
└───────────────────────────┼────────────────────┼─────────────┘
                            │                    │
┌───────────────────────────┼────────────────────┼─────────────┐
│                      DATA LAYER                │             │
│                           │                    │             │
│  ┌──────────────┐  ┌──────┴───────┐  ┌────────┴──────────┐  │
│  │    Redis     │  │  PostgreSQL  │  │   MCP Servers     │  │
│  │   (Cache)    │  │  (Primary)   │  │   (Data Access)   │  │
│  └──────────────┘  └──────────────┘  └───────────────────┘  │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## Service Boundaries

### Frontend (Next.js)
- **Responsibility**: User interface, client-side routing, tenant branding
- **Communicates with**: Backend API only
- **Never communicates with**: Databases, AI service, MCP servers
- **Key pattern**: Server-side rendering for SEO, client-side for interactivity

### Backend (Express)
- **Responsibility**: Authentication, authorization, CRUD, request proxying
- **Communicates with**: PostgreSQL (via Prisma), Redis, AI service
- **Key pattern**: Clean Architecture layers (Controller → Service → Repository)

### AI Service (FastAPI)
- **Responsibility**: AI agent orchestration, MCP client management, prompt engineering
- **Communicates with**: MCP servers, LLM APIs (OpenAI, Gemini)
- **Key pattern**: LangGraph state machines with tool-calling agents

---

## Multi-Tenancy Model

DataBridgeAI uses **subdomain-based multi-tenancy** with **shared database, schema isolation**:

1. Each tenant gets a unique subdomain: `company1.databridgeai.com`
2. All tenants share the same PostgreSQL instance
3. Every database query is scoped by `tenantId` — enforced at the repository layer
4. Tenant resolution happens at the middleware layer (both Nginx and Express)

---

## Data Flow: AI Query

```
User asks: "What were our top sales last month?"
    ↓
1. Frontend sends POST /api/chat with message
    ↓
2. Backend authenticates user, resolves tenant
    ↓
3. Backend proxies request to AI service with tenant context
    ↓
4. AI service routes to analytics agent (LangGraph)
    ↓
5. Agent decides to use database tool
    ↓
6. Tool invokes MCP client → MCP database server
    ↓
7. MCP server executes tenant-scoped SQL query
    ↓
8. Results flow back: MCP → Tool → Agent → AI Service → Backend → Frontend
    ↓
9. User sees: "Your top 5 sales last month were..."
```

---

## Security Principles

| Principle | Implementation |
|-----------|---------------|
| **Tenant Isolation** | Every query scoped by tenantId at repository layer |
| **Least Privilege** | AI agents access data only through MCP tools |
| **Defense in Depth** | Auth at Nginx, Express middleware, and AI service |
| **Audit Trail** | Every action logged with tenant, user, and timestamp |
| **Secret Management** | Environment variables, never hardcoded |
