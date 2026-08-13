import os
import json
import sys
from rag import (
    process_and_store_document, 
    search_in_qdrant, 
    list_tenant_documents, 
    delete_tenant_document,
    delete_cloudinary_document
)

def log_error(msg: str):
    print(f"Errors: {msg}", file=sys.stderr)

def ingest_document(tenant_id: str, file_path: str) -> str:
    try:
        if not os.path.exists(file_path):
            return json.dumps({"error": f"File not found: {file_path}"})
            
        result = process_and_store_document(tenant_id, file_path)
        return json.dumps(result)
    except Exception as e:
        log_error(str(e))
        return json.dumps({"error": str(e)})

def search_documents(tenant_id: str, query: str, top_k: int = 3) -> str:
    try:
        results = search_in_qdrant(tenant_id, query, top_k)
        return json.dumps(results)
    except Exception as e:
        log_error(str(e))
        return json.dumps({"error": str(e)})

def list_documents(tenant_id: str) -> str:
    try:
        docs = list_tenant_documents(tenant_id)
        return json.dumps({"documents": docs})
    except Exception as e:
        log_error(str(e))
        return json.dumps({"error": str(e)})

def delete_document(tenant_id: str, document_name: str, public_id: str = None) -> str:
    try:
        delete_tenant_document(tenant_id, document_name)
        if public_id:
            delete_cloudinary_document(public_id)
        return json.dumps({"success": True, "message": f"Deleted {document_name}"})
    except Exception as e:
        log_error(str(e))
        return json.dumps({"error": str(e)})
