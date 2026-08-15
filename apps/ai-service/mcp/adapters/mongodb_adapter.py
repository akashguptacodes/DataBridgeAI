import pymongo
import json
from .base_adapter import DatabaseAdapter
import sys
from bson import json_util

def log_error(msg: str):
    print(f"Errors: {msg}", file=sys.stderr)

class MongoDBAdapter(DatabaseAdapter):
    def __init__(self, uri: str, db_name: str):
        self.uri = uri
        self.db_name = db_name

    def _get_db(self):
        client = pymongo.MongoClient(self.uri)
        return client[self.db_name]

    def list_tables(self) -> str:
        try:
            db = self._get_db()
            collections = db.list_collection_names()
            return json.dumps([{"collection": c} for c in collections])
        except Exception as e:
            log_error(str(e))
            return f"Database error: {str(e)}"

    def describe_table(self, table_name: str) -> str:
        try:
            db = self._get_db()
            doc = db[table_name].find_one()
            if not doc:
                return f"Collection '{table_name}' is empty or does not exist."
            
            schema = [{"field": k, "type": type(v).__name__} for k, v in doc.items()]
            return json.dumps(schema)
        except Exception as e:
            log_error(str(e))
            return f"Error: {str(e)}"

    def execute_query(self, query: str) -> str:
        try:
            db = self._get_db()
            query_dict = json.loads(query)
            
            collection_name = query_dict.get("collection")
            pipeline = query_dict.get("pipeline") or []
            
            if not collection_name:
                return "Error: Missing 'collection' in query JSON."
                
            results = list(db[collection_name].aggregate(pipeline))
            return json_util.dumps(results)
            
        except json.JSONDecodeError:
            log_error("Invalid JSON")
            return "Error: Query must be valid JSON."
        except Exception as e:
            log_error(str(e))
            return f"Error executing query: {str(e)}"

    def get_prompt_instructions(self) -> str:
        return (
            "Write a valid MongoDB aggregation pipeline to answer the user's question.\n"
            "IMPORTANT RULES:\n"
            "1. ONLY use field names that exactly match the provided schema. MongoDB is case-sensitive (e.g., 'Type' is different from 'type').\n"
            "2. Do NOT invent or guess filters for fields unless explicitly requested. If the user asks for 'real estate posts' and the collection is named 'posts', do not add arbitrary $match filters for 'real estate'.\n"
            "Return ONLY a raw JSON object with this exact structure:\n"
            "{\n"
            "  \"collection\": \"collection_name\",\n"
            "  \"pipeline\": [ { \"$match\": { ... } }, { \"$group\": { ... } } ]\n"
            "}\n"
            "Do not include any explanation, markdown formatting, or code blocks."
        )
