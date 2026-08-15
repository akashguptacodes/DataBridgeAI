import os
import uuid
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct, Filter, FieldCondition, MatchValue, PayloadSchemaType
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader
import docx
from dotenv import load_dotenv
import cloudinary
import cloudinary.uploader
import cloudinary.api

# Load env variables from the root of the ai-service
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
load_dotenv(env_path)

url = os.getenv("CLOUDINARY_URL", "").strip('"').replace("cloudinary://", "")
if url:
    api_key_secret, cloud_name = url.split('@')
    api_key, api_secret = api_key_secret.split(':')
    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret
    )

if not os.getenv("GEMINI_API_KEY"):
    raise ValueError("GEMINI_API_KEY is not set in the .env file!")

# Initialize Qdrant Client (Connecting to Docker container)
qdrant_url = os.getenv("QDRANT_URL", "http://localhost:6333")
qdrant_api_key = os.getenv("QDRANT_API_KEY")

if qdrant_api_key:
    client = QdrantClient(url=qdrant_url, api_key=qdrant_api_key)
else:
    client = QdrantClient(url=qdrant_url)
COLLECTION_NAME = "documents"

# Initialize Gemini Embeddings
embeddings_model = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2")

# Ensure Qdrant collection exists (Gemini embedding-2 outputs 3072-dimensional vectors)
try:
    client.get_collection(COLLECTION_NAME)
except Exception:
    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=VectorParams(size=3072, distance=Distance.COSINE),
    )

# Ensure payload index exists for filtered queries (required by Qdrant Cloud)
try:
    client.create_payload_index(
        collection_name=COLLECTION_NAME,
        field_name="user_id",
        field_schema=PayloadSchemaType.KEYWORD,
    )
except Exception:
    pass  # Index already exists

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

def process_and_store_document(user_id: str, file_path: str) -> dict:
    """Reads a file, chunks it, generates embeddings, stores in Qdrant, and uploads to Cloudinary."""
    document_name = os.path.basename(file_path)
    
    # Upload to Cloudinary
    try:
        upload_result = cloudinary.uploader.upload(
            file_path, 
            folder=f"databridgeai/documents/{user_id}", 
            resource_type="raw"
        )
        cloudinary_url = upload_result.get("secure_url")
        cloudinary_public_id = upload_result.get("public_id")
    except Exception as e:
        raise ValueError(f"Cloudinary upload failed: {e}")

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
                    "user_id": user_id,
                    "document_name": document_name,
                    "chunk_index": i,
                    "source": file_path,
                    "text": chunk_text
                }
            )
        )
    
    # Store in Vector Database
    client.upsert(collection_name=COLLECTION_NAME, points=points)
    return {
        "chunks": len(chunks), 
        "document_name": document_name, 
        "cloudinary_url": cloudinary_url,
        "cloudinary_public_id": cloudinary_public_id,
        "success": True
    }

def search_in_qdrant(user_id: str, query: str, top_k: int = 3) -> list:
    """Embeds the query and performs a similarity search in Qdrant, filtered by user."""
    query_vector = embeddings_model.embed_query(query)
    
    # Vector Search (Use query_points in new Qdrant versions)
    search_result = client.query_points(
        collection_name=COLLECTION_NAME,
        query=query_vector,
        limit=top_k,
        query_filter=Filter(
            must=[FieldCondition(key="user_id", match=MatchValue(value=user_id))]
        )
    )
    
    # Format results
    return [{
        "document_name": hit.payload.get("document_name"),
        "text": hit.payload.get("text"),
        "score": hit.score
    } for hit in search_result.points]

def list_user_documents(user_id: str) -> list:
    """Lists unique document names uploaded by a user."""
    # Scroll retrieves points matching the filter. In production, an auxiliary DB is better for listing.
    records, _ = client.scroll(
        collection_name=COLLECTION_NAME,
        scroll_filter=Filter(must=[FieldCondition(key="user_id", match=MatchValue(value=user_id))]),
        limit=1000,
        with_payload=["document_name"]
    )
    docs = set(record.payload.get("document_name") for record in records if record.payload)
    return list(docs)

def delete_user_document(user_id: str, document_name: str) -> bool:
    """Deletes all chunks belonging to a specific document for a user."""
    client.delete(
        collection_name=COLLECTION_NAME,
        points_selector=Filter(
            must=[
                FieldCondition(key="user_id", match=MatchValue(value=user_id)),
                FieldCondition(key="document_name", match=MatchValue(value=document_name))
            ]
        )
    )
    return True

def delete_cloudinary_document(public_id: str) -> bool:
    """Deletes a raw document from Cloudinary."""
    try:
        cloudinary.uploader.destroy(public_id, resource_type="raw")
        return True
    except Exception as e:
        print(f"Failed to delete from cloudinary: {e}")
        return False
