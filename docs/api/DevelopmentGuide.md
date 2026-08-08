# Development Guide

## Prerequisites

Before starting development on DataBridgeAI, ensure you have the following installed:

| Tool | Minimum Version | Purpose |
|------|----------------|---------|
| **Node.js** | 20.x | Frontend and backend runtime |
| **npm** | 10.x | JavaScript package manager |
| **Python** | 3.12 | AI service runtime |
| **pip** | 23.x | Python package manager |
| **PostgreSQL** | 15.x | Primary database |
| **Redis** | 7.x | Cache and session store |
| **Docker** | 24.x | Container runtime (optional for local dev) |
| **Git** | 2.40+ | Version control |

---

## Initial Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-org/DataBridgeAI.git
cd DataBridgeAI

# 2. Set up environment variables
cp .env.example .env
# Edit .env with your local values (database URL, API keys, etc.)

# 3. Install frontend dependencies
cd apps/frontend
npm install

# 4. Install backend dependencies
cd ../backend
npm install

# 5. Set up Python virtual environment for AI service
cd ../ai-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# 6. Set up the database
cd ../../apps/backend
npx prisma migrate dev
npx prisma db seed  # When seed scripts are implemented
```

---

## Running Services

### Option 1: Individual Services

```bash
# Terminal 1 — Frontend (port 3000)
cd apps/frontend && npm run dev

# Terminal 2 — Backend (port 4000)
cd apps/backend && npm run dev

# Terminal 3 — AI Service (port 8000)
cd apps/ai-service
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

### Option 2: Docker Compose (when implemented)

```bash
docker-compose up -d
```

---

## Development Workflow

1. **Create a feature branch** from `main`
2. **Write code** following the [Coding Standards](../CodingStandards.md)
3. **Run linters** before committing: `./infrastructure/scripts/lint.sh`
4. **Write tests** for new functionality
5. **Submit a PR** with a clear description
6. **Request review** from at least one team member

---

## Environment Variables

See `.env.example` for the complete list. Key variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Secret for JWT token signing |
| `OPENAI_API_KEY` | For AI | OpenAI API key |
| `REDIS_URL` | For cache | Redis connection string |

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port already in use | Check for running processes: `lsof -i :3000` |
| Database connection failed | Verify PostgreSQL is running and DATABASE_URL is correct |
| Python import errors | Ensure virtual environment is activated |
| Node module errors | Delete `node_modules` and run `npm install` |
