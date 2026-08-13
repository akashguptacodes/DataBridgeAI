import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any
import json
import sys

base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))
mcp_dir = os.path.join(base_dir, "mcp")

router = APIRouter()

class DocumentIngestRequest(BaseModel):
    tenant_id: str
    file_path: str

@router.post("/ingest")
def ingest_document(request: DocumentIngestRequest) -> Any:
    """
    Calls the Document RAG tool directly to ingest a document for a given tenant.
    """
    if not os.path.exists(request.file_path):
        raise HTTPException(status_code=400, detail=f"File not found: {request.file_path}")
        
    try:
        sys.path.insert(0, mcp_dir)
        import document_tools
        sys.path.pop(0)
        
        # Call the tool directly to avoid anyio TaskGroup collisions in FastAPI
        res_json = document_tools.ingest_document(request.tenant_id, request.file_path)
        parsed = json.loads(res_json)
        
        if isinstance(parsed, dict) and "error" in parsed:
            raise HTTPException(status_code=400, detail=parsed["error"])
            
        return parsed
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("")
def list_documents(tenant_id: str = "default") -> Any:
    """
    Lists documents for the specified tenant using the Document RAG tool directly.
    """
    try:
        sys.path.insert(0, mcp_dir)
        import document_tools
        sys.path.pop(0)
        
        # Call the tool directly to avoid anyio TaskGroup collisions in FastAPI
        res_json = document_tools.list_documents(tenant_id)
        parsed = json.loads(res_json)
        
        if isinstance(parsed, dict) and "error" in parsed:
            raise HTTPException(status_code=400, detail=parsed["error"])
            
        return parsed
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class DocumentDeleteRequest(BaseModel):
    tenant_id: str
    document_name: str
    public_id: str = None

@router.delete("")
def delete_document(request: DocumentDeleteRequest) -> Any:
    """
    Deletes a document from Qdrant and Cloudinary for the given tenant.
    """
    try:
        sys.path.insert(0, mcp_dir)
        import document_tools
        sys.path.pop(0)
        
        # Call the tool directly to avoid anyio TaskGroup collisions in FastAPI
        res_json = document_tools.delete_document(request.tenant_id, request.document_name, request.public_id)
        parsed = json.loads(res_json)
        
        if isinstance(parsed, dict) and "error" in parsed:
            raise HTTPException(status_code=400, detail=parsed["error"])
            
        return parsed
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
