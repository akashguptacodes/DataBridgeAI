# Development Guide

## Prerequisites
- Python 3.12+
- `uv` installed (`pip install uv`)

## Setup Instructions

1. **Navigate to the service:**
   ```bash
   cd apps/ai-service
   ```

2. **Sync Dependencies:**
   Run the following to create the virtual environment and install dependencies:
   ```bash
   uv sync
   ```

3. **Configure Environment:**
   Create an `.env` file in `apps/ai-service/` based on `settings.py`:
   ```env
   PORT=8000
   NODE_ENV=development
   LOG_LEVEL=DEBUG
   ```

4. **Run the Server:**
   ```bash
   uv run uvicorn app.main:app --reload
   ```

## Adding New Packages
Always use `uv add <package>` instead of `pip install`. This ensures `pyproject.toml` stays up to date.
