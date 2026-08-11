import os
import uuid
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct, Filter, FieldCondition, MatchValue
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader
import docx
from dotenv import load_dotenv

# Load env variables from the root of the ai-service
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
load_dotenv(env_path)

if not os.getenv("GEMINI_API_KEY"):
    raise ValueError("GEMINI_API_KEY is not set in the .env file!")

# Initialize Qdrant Client (Connecting to Docker container)
client = QdrantClient(url=os.getenv("QDRANT_URL", "http://localhost:6333"))
COLLECTION_NAME = "documents"

# Initialize Gemini Embeddings
embeddings_model = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2")

# Ensure Qdrant collection exists (Gemini embedding-001 outputs 768-dimensional vectors)
try:
    client.get_collection(COLLECTION_NAME)
except Exception:
    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=VectorParams(size=3072, distance=Distance.COSINE),
    )

def extract_text(file_path: str) -> str:
    """Helper to extract text from PDF, DOCX, or TXT."""
    ext = file_path.lower().split('.')[-1]
    if ext == 'txt':
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    elif ext == 'pdf':
        reader = PdfReader(file_path)
        return "\n".join(page.extract_text() for page in reader.pages if page.extract_text())
    elif ext == 'docx':
        doc = docx.Document(file_path)
        return "\n".join([p.text for p in doc.paragraphs])
    else:
        raise ValueError(f"Unsupported file format: {ext}")

def process_and_store_document(tenant_id: str, file_path: str) -> dict:
    """Reads a file, chunks it, generates embeddings, and stores in Qdrant."""
    document_name = os.path.basename(file_path)
    text = extract_text(file_path)
    
    if not text.strip():
        raise ValueError("No text could be extracted from the document.")

    # Chunking: 1000 characters with 200 overlap to maintain context
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    chunks = splitter.split_text(text)
    
    # Embeddings: Convert text chunks into vector numbers using Gemini
    embeddings = embeddings_model.embed_documents(chunks)
    
    # Prepare points (vectors + metadata) for Qdrant
    points = []
    for i, (chunk_text, vector) in enumerate(zip(chunks, embeddings)):
        points.append(
            PointStruct(
                id=str(uuid.uuid4()),
                vector=vector,
                payload={
                    "tenant_id": tenant_id,
                    "document_name": document_name,
                    "chunk_index": i,
                    "source": file_path,
                    "text": chunk_text
                }
            )
        )
    
    # Store in Vector Database
    client.upsert(collection_name=COLLECTION_NAME, points=points)
    return {"chunks": len(chunks), "document_name": document_name, "success": True}

def search_in_qdrant(tenant_id: str, query: str, top_k: int = 3) -> list:
    """Embeds the query and performs a similarity search in Qdrant, filtered by tenant."""
    query_vector = embeddings_model.embed_query(query)
    
    # Vector Search (Use query_points in new Qdrant versions)
    search_result = client.query_points(
        collection_name=COLLECTION_NAME,
        query=query_vector,
        limit=top_k,
        query_filter=Filter(
            must=[FieldCondition(key="tenant_id", match=MatchValue(value=tenant_id))]
        )
    )
    
    # Format results
    return [{
        "document_name": hit.payload.get("document_name"),
        "text": hit.payload.get("text"),
        "score": hit.score
    } for hit in search_result.points]

def list_tenant_documents(tenant_id: str) -> list:
    """Lists unique document names uploaded by a tenant."""
    # Scroll retrieves points matching the filter. In production, an auxiliary DB is better for listing.
    records, _ = client.scroll(
        collection_name=COLLECTION_NAME,
        scroll_filter=Filter(must=[FieldCondition(key="tenant_id", match=MatchValue(value=tenant_id))]),
        limit=1000,
        with_payload=["document_name"]
    )
    docs = set(record.payload.get("document_name") for record in records if record.payload)
    return list(docs)

def delete_tenant_document(tenant_id: str, document_name: str) -> bool:
    """Deletes all chunks belonging to a specific document for a tenant."""
    client.delete(
        collection_name=COLLECTION_NAME,
        points_selector=Filter(
            must=[
                FieldCondition(key="tenant_id", match=MatchValue(value=tenant_id)),
                FieldCondition(key="document_name", match=MatchValue(value=document_name))
            ]
        )
    )
    return True
