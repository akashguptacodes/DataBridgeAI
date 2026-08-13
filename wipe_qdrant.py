import os
from qdrant_client import QdrantClient

client = QdrantClient(url="http://localhost:6333")
COLLECTION_NAME = "documents"

try:
    client.delete_collection(collection_name=COLLECTION_NAME)
    print("Collection deleted successfully!")
except Exception as e:
    print("Error deleting collection:", e)
