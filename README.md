<!-- ===========================================================================
  DataBridgeAI — README
  Purpose: Primary entry point for developers, stakeholders, and contributors.
  Provides project vision, architecture, setup instructions, and conventions.
=========================================================================== -->

<div align="center">

# 🌉 DataBridgeAI

### Enterprise-Grade AI Analytics Platform

*Connect your data. Ask questions. Get answers.*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org)
[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://python.org)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org)

</div>

---

## 📌 Project Vision

DataBridgeAI is an **enterprise AI platform** that allows you to easily connect your data sources and interact with them using natural language. 

By exposing secure **MCP (Model Context Protocol) Servers** over SSE, clients can connect their own AI agents (like Claude Desktop or Cursor) directly to your data securely—without the frontend ever needing to manage raw data ingestion.

---

## 🏗️ Architecture & Flow

```text
Next.js Client (UI & Settings)
       ↓
Node.js/Express Backend (Auth, API Gateway & Database ORM)
       ↓
Python FastAPI AI Service (MCP Server Host over SSE)
       ↓
┌────────────────────────────────────────────────────────┐
│             Exposed MCP Servers (via SSE)              │
│ - Database MCP (/mcp/database) - SQL/MongoDB queries   │
│ - Document MCP (/mcp/documents) - RAG Semantic Search  │
│ - Chart MCP (/mcp/charts) - Data Visualizations        │
└────────────────────────────────────────────────────────┘
       ↑
External AI Clients (Claude Desktop / Cursor)
(Connect directly to MCPs using API Keys)
```

### The Developer Hub Flow
1. Users log into the **Next.js Client**.
2. They navigate to the **Developer Hub** to generate an API key.
3. The **Express Backend** stores a secure SHA-256 hash of this key.
4. The user adds the configuration to their **Claude Desktop** config file, pointing directly to the Python AI Service.
5. When Claude queries the MCP Server, the **Python AI Service** intercepts the connection, validates the API key against the Node.js backend (`/verify`), and then serves the data securely!

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend Client** | Next.js, React, TailwindCSS, shadcn/ui |
| **Backend** | Node.js, Express |
| **AI Service & MCPs** | Python 3.12, FastAPI, LangGraph, FastMCP |
| **Database** | PostgreSQL (Neon) & MongoDB |
| **ORM** | Prisma |
| **Deployment** | Vercel (Frontend), Render (Backend & AI) |

---

## 📁 Folder Structure

```
DataBridgeAI/
│
├── apps/
│   ├── client/            # Next.js web application (formerly tenant)
│   ├── backend/           # Node.js/Express API server
│   └── ai-service/        # Python FastAPI AI service (MCP Host)
│
├── .github/
│   └── workflows/         # CI/CD pipeline definitions
│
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

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-org/DataBridgeAI.git
cd DataBridgeAI

# 2. Copy environment variables
cp .env.example .env

# 3. Install frontend dependencies
cd apps/client && npm install

# 4. Install backend dependencies
cd ../backend && npm install

# 5. Install AI service dependencies
cd ../ai-service && pip install -r requirements.txt
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit with conventional commits (`feat:`, `fix:`, `docs:`)
4. Push and open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.
