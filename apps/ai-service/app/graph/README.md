# LangGraph Orchestration Guide

This folder contains the core orchestration logic for the AI Copilot.

## Architecture: Gemini LLM Integration
We have integrated **Gemini** using the standard **OpenAI Python SDK**. 
This is achieved by pointing the OpenAI client's `base_url` to Google's OpenAI-compatible endpoint (`https://generativelanguage.googleapis.com/v1beta/openai/`). This allows us to use industry-standard SDK patterns while leveraging Google's powerful Gemini models.

## Core Concepts

- **Graph State (`state.py`)**: Holds the `question`, `route`, fetched context, and the `final_answer`.
- **LLM Router (`router.py`)**: Uses Gemini to semantically classify the user's intent into exactly one of `DATABASE`, `DOCUMENT`, `BOTH`, or `UNKNOWN`, outputting strict JSON.
- **Dynamic Database Fetch (`graph.py`)**: 
  - Retrieves the current DB schema.
  - Prompts Gemini to dynamically write a SQL `SELECT` query.
  - **Security**: Validates the query locally to explicitly reject destructive keywords (`INSERT`, `DROP`, etc.) before passing it to the MCP client.
- **Final Answer Generator (`graph.py`)**: A final LLM node that synthesizes all retrieved context (structured DB results + unstructured Document results) into a concise, natural language response.

## Workflow

### Normal Request
```text
User Question
      ↓
Gemini LLM Router
      ↓
Database MCP
      ↓
PostgreSQL
      ↓
Results fetched into Graph State
      ↓
Final Gemini Answer
```

### Chart Request
```text
User Question
      ↓
Gemini LLM Router (Identifies needs_chart=True)
      ↓
Database MCP
      ↓
PostgreSQL (Structured Data)
      ↓
Chart MCP (Generates PNG using Matplotlib)
      ↓
Chart generated at temp/charts/
      ↓
Final Gemini Answer + Chart Info
```

## Why is Chart MCP separate?
1. **Separation of Concerns:** Chart MCP doesn't need database access, and Database MCP doesn't need graphing libraries (`matplotlib`, `pandas`).
2. **Security:** Chart MCP only receives the exact structured data it needs to plot. It cannot arbitrarily query the database.
3. **Efficiency:** Chart MCP is completely bypassed when users only ask for data ("What were sales last month?") instead of visualizations.
