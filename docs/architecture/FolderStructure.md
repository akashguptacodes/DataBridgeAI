# Folder Structure

## Overview

DataBridgeAI uses a **monorepo** structure with three application services, three shared packages, and supporting infrastructure. Every directory has a specific purpose — no empty placeholders.

---

## Root

```
DataBridgeAI/
├── apps/                    # Application services
├── packages/                # Shared code packages
├── infrastructure/          # DevOps, Docker, scripts
├── docs/                    # Project documentation
├── .github/                 # GitHub CI/CD workflows
├── docker-compose.yml       # Multi-service orchestration
├── .env.example             # Environment variable template
├── .gitignore               # Git exclusion rules
└── README.md                # Project entry point
```

---

## Apps

### Frontend (`apps/frontend/`)

```
frontend/
├── src/
│   ├── components/      # Reusable UI building blocks (Button, Modal, Table)
│   ├── features/        # Feature modules (dashboard, chat, settings, billing)
│   ├── layouts/          # Page layout shells (DashboardLayout, AuthLayout)
│   ├── hooks/            # Custom React hooks (useAuth, useTenant, useChat)
│   ├── contexts/         # React Context providers (Auth, Tenant, Theme)
│   ├── services/         # API client layer (all HTTP calls to backend)
│   ├── types/            # JSDoc type definitions
│   ├── utils/            # Pure utility functions (formatters, validators)
│   ├── styles/           # Global CSS, TailwindCSS config, design tokens
│   └── middleware/       # Next.js edge middleware (tenant, auth)
├── public/               # Static assets (favicon, logo, manifest)
├── package.json
├── next.config.js
└── jsconfig.json
```

### Backend (`apps/backend/`)

```
backend/
├── src/
│   ├── controllers/     # HTTP request handlers (parse → delegate → respond)
│   ├── routes/          # Express route definitions (URL → controller mapping)
│   ├── middlewares/     # Cross-cutting concerns (auth, tenant, rate limit)
│   ├── services/        # Business logic (framework-agnostic use cases)
│   ├── repositories/    # Data access layer (Prisma queries)
│   ├── models/          # Prisma schema and database model definitions
│   ├── config/          # Environment config and constants
│   ├── utils/           # Logger, error classes, response formatters
│   ├── types/           # JSDoc type definitions
│   └── validators/      # Request validation schemas (Joi/Zod)
├── package.json
└── jsconfig.json
```

### AI Service (`apps/ai-service/`)

```
ai-service/
├── app/
│   ├── agents/          # LangGraph agent definitions (analytics, document, router)
│   ├── graph/           # LangGraph graph structure (nodes, edges, state)
│   ├── mcp/
│   │   ├── servers/     # MCP server implementations (database, filesystem, charts)
│   │   └── clients/     # MCP client connectors (connect agents to servers)
│   ├── tools/           # LangChain tool definitions (bridges MCP to agents)
│   ├── prompts/         # System prompts, templates, few-shot examples
│   ├── memory/          # Conversation memory backends (buffer, persistent)
│   ├── schemas/         # Pydantic request/response models
│   ├── config/          # AI service configuration (API keys, model settings)
│   ├── core/            # Abstract base classes and interfaces
│   ├── utils/           # Python utilities (logging, token counting, retry)
│   └── main.py          # FastAPI entry point
├── requirements.txt
└── pyproject.toml
```

---

## Packages

```
packages/
├── shared-types/        # JSDoc type definitions shared across frontend/backend
├── shared-config/       # Environment configuration loader
└── shared-utils/        # Pure utility functions (formatting, validation)
```

---

## Infrastructure

```
infrastructure/
├── docker/
│   ├── frontend/        # Next.js Dockerfile
│   ├── backend/         # Express Dockerfile
│   ├── ai/              # FastAPI Dockerfile
│   ├── postgres/        # PostgreSQL config and init scripts
│   └── nginx/           # Nginx Dockerfile and config
├── nginx/               # Canonical Nginx reverse proxy configuration
└── scripts/
    ├── setup.sh         # First-time project setup
    ├── dev.sh           # Start all services in dev mode
    ├── build.sh         # Build all services for production
    ├── lint.sh          # Lint all services
    └── format.sh        # Format all services
```

---

## Documentation

```
docs/
├── architecture/
│   ├── Architecture.md      # System architecture and data flow
│   └── FolderStructure.md   # This file
├── api/
│   └── DevelopmentGuide.md  # Dev environment setup and workflow
├── deployment/
│   └── Contributing.md      # Contribution guidelines
├── CodingStandards.md       # Code style and conventions
└── Roadmap.md               # Feature roadmap by phase
```
