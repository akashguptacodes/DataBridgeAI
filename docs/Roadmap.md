# Roadmap

## Overview

DataBridgeAI development follows a phased approach, building from foundation to enterprise-scale features. Each phase has clear deliverables and acceptance criteria.

---

## Phase 1 — Foundation ✅

**Goal**: Establish project structure, documentation, and development environment.

- [x] Monorepo folder structure
- [x] Documentation (architecture, folder structure, coding standards)
- [x] Docker Compose skeleton
- [x] Environment configuration
- [x] CI/CD workflow skeletons
- [x] Development scripts

---

## Phase 2 — Core Infrastructure

**Goal**: Authentication, database schema, and multi-tenant middleware.

- [ ] PostgreSQL schema design (Prisma)
- [ ] User and Tenant models with relationships
- [ ] JWT authentication (signup, login, logout, refresh)
- [ ] Multi-tenant middleware (subdomain resolution)
- [ ] Role-based access control (RBAC)
- [ ] Request validation layer
- [ ] Error handling middleware
- [ ] Structured logging

---

## Phase 3 — Dashboard & Team Management

**Goal**: Core SaaS features — dashboard, team, settings.

- [ ] Dashboard layout (sidebar, header, content area)
- [ ] Analytics dashboard with placeholder data
- [ ] Team member management (invite, remove, roles)
- [ ] Company settings page
- [ ] User profile and preferences
- [ ] Responsive design (mobile-first)

---

## Phase 4 — AI Integration

**Goal**: Natural language querying with LangGraph agents and MCP.

- [ ] FastAPI AI service setup
- [ ] LangGraph agent framework
- [ ] MCP database server (read-only SQL queries)
- [ ] MCP filesystem server (document access)
- [ ] AI chat interface (frontend)
- [ ] Streaming responses
- [ ] Conversation history and persistence
- [ ] Prompt engineering and guardrails

---

## Phase 5 — Data Connectors & Documents

**Goal**: Connect external data sources and enable document upload.

- [ ] Database connection management UI
- [ ] Support for PostgreSQL, MySQL, SQLite connectors
- [ ] Document upload (PDF, CSV, Excel)
- [ ] Document processing pipeline
- [ ] RAG (Retrieval-Augmented Generation) for documents
- [ ] MCP charts server for visualization

---

## Phase 6 — Billing & Audit

**Goal**: Usage-based billing and comprehensive audit logging.

- [ ] Subscription plan management
- [ ] Usage metering (API calls, tokens, storage)
- [ ] Payment integration (Stripe)
- [ ] Audit log recording (all actions)
- [ ] Audit log viewer with filters
- [ ] Export audit logs (CSV, JSON)

---

## Phase 7 — Production Readiness

**Goal**: Deploy to production with monitoring and scaling.

- [ ] Docker production builds
- [ ] Nginx reverse proxy with SSL
- [ ] Health check endpoints
- [ ] Application monitoring (metrics, alerts)
- [ ] Database backup automation
- [ ] Rate limiting and abuse prevention
- [ ] Security audit and penetration testing
- [ ] Performance optimization
- [ ] Documentation finalization

---

## Future Considerations

| Feature | Description |
|---------|-------------|
| **SSO** | SAML/OAuth enterprise single sign-on |
| **Webhooks** | Event notifications to external services |
| **API Keys** | Programmatic access for tenant developers |
| **White-label** | Custom branding per tenant |
| **Mobile App** | React Native companion app |
| **Marketplace** | MCP server plugin marketplace |
