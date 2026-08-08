# Document RAG MCP Server

This server allows AI Agents to securely store and search their private company documents using RAG.

## What is RAG?
**RAG (Retrieval-Augmented Generation)** is a technique used to give AI models external knowledge. Instead of fine-tuning the model, you retrieve relevant information from a database and inject it into the AI's prompt before it answers.

## Key Concepts

- **Why Chunking?** 
  AI models have a context limit (they can only read so much text at once). By using `RecursiveCharacterTextSplitter`, we break a 100-page PDF into small paragraphs (1000 characters). This allows the AI to only read the specific paragraphs that contain the answer.

- **Why Embeddings?**
  Embeddings are arrays of numbers (vectors) that represent the *meaning* of text. The word "Dog" and "Canine" have similar numbers. We use Google Gemini to generate these embeddings.

- **Why a Vector Database?**
  Traditional databases (like PostgreSQL) search for exact words (e.g., `WHERE text LIKE '%leave%'`). 
  Vector databases (like **Qdrant**) search for *meaning*. If you search "Time off rules", Qdrant will find chunks containing "Leave Policy" because their embeddings (vectors) are numerically close to each other!

## Difference between PostgreSQL and Qdrant
- **PostgreSQL**: Used for structured, relational data (Users, Chats, Passwords, Connections). Exact match searching.
- **Qdrant**: Used for unstructured data (PDFs, Word Docs). Similarity matching.

## How the AI Agent will use this Server
1. An employee asks the Copilot: "What are our working hours?"
2. The AI Agent realizes it needs company data, so it calls `search_documents("Working hours", top_k=2)` through this MCP Server.
3. The MCP server generates an embedding for "Working hours", queries Qdrant, and returns the most relevant paragraphs from the Employee Handbook PDF.
4. The AI reads those paragraphs and formulates a helpful answer.

## How to Test It
You can test the entire RAG pipeline (PDF creation, extraction, chunking, embedding, Qdrant storage, and Semantic Searching) by running:

```bash
cd apps/ai-service
python -m uv run python mcp/test_document.py
```
