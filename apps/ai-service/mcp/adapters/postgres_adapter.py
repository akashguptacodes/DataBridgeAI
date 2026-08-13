import psycopg2
from psycopg2.extras import RealDictCursor
import json
from .base_adapter import DatabaseAdapter
import sys

def log_error(msg: str):
    print(f"Errors: {msg}", file=sys.stderr)

class PostgresAdapter(DatabaseAdapter):
    def __init__(self, dsn: str):
        self.dsn = dsn

    def _get_conn(self):
        return psycopg2.connect(self.dsn, cursor_factory=RealDictCursor)

    def list_tables(self) -> str:
        try:
            with self._get_conn() as conn:
                with conn.cursor() as cursor:
                    cursor.execute("""
                        SELECT table_name 
                        FROM information_schema.tables 
                        WHERE table_schema = 'public'
                    """)
                    tables = cursor.fetchall()
            return json.dumps(tables, default=str)
        except Exception as e:
            log_error(str(e))
            return f"Database error: {str(e)}"

    def describe_table(self, table_name: str) -> str:
        try:
            with self._get_conn() as conn:
                with conn.cursor() as cursor:
                    cursor.execute("""
                        SELECT column_name, data_type, is_nullable
                        FROM information_schema.columns
                        WHERE table_name = %s
                    """, (table_name,))
                    columns = cursor.fetchall()
            if not columns:
                return f"Table not found: {table_name}"
            return json.dumps(columns, default=str)
        except Exception as e:
            log_error(str(e))
            return f"Error: {str(e)}"

    def execute_query(self, query: str) -> str:
        # Validate read-only
        forbidden = ["INSERT", "UPDATE", "DELETE", "DROP", "ALTER", "TRUNCATE", "CREATE", "GRANT", "REVOKE"]
        query_upper = query.upper()
        if any(word in query_upper for word in forbidden):
            return "Error: Invalid SQL. Only SELECT queries are permitted."

        try:
            with self._get_conn() as conn:
                with conn.cursor() as cursor:
                    cursor.execute(query)
                    results = cursor.fetchall()
            return json.dumps(results, default=str)
        except Exception as e:
            log_error(str(e))
            return f"Error executing query: {str(e)}"

    def get_prompt_instructions(self) -> str:
        return (
            "Write a valid, read-only PostgreSQL SELECT query.\n"
            "IMPORTANT: This database uses Prisma, so table names and column names are case-sensitive! "
            "You MUST enclose all table names in double quotes (e.g., SELECT * FROM \"Tenant\").\n"
            "Return ONLY the raw SQL query string, no explanation, no markdown formatting."
        )
