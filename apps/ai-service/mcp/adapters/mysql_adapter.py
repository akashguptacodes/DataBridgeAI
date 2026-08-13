import pymysql
import json
from .base_adapter import DatabaseAdapter
import sys

def log_error(msg: str):
    print(f"Errors: {msg}", file=sys.stderr)

class MySQLAdapter(DatabaseAdapter):
    def __init__(self, host, port, user, password, db):
        self.host = host
        self.port = port
        self.user = user
        self.password = password
        self.db = db

    def _get_conn(self):
        return pymysql.connect(
            host=self.host,
            port=self.port,
            user=self.user,
            password=self.password,
            database=self.db,
            cursorclass=pymysql.cursors.DictCursor
        )

    def list_tables(self) -> str:
        try:
            conn = self._get_conn()
            with conn.cursor() as cursor:
                cursor.execute("SHOW TABLES")
                tables = cursor.fetchall()
            conn.close()
            return json.dumps(tables, default=str)
        except Exception as e:
            log_error(str(e))
            return f"Database error: {str(e)}"

    def describe_table(self, table_name: str) -> str:
        try:
            conn = self._get_conn()
            with conn.cursor() as cursor:
                cursor.execute(f"DESCRIBE {table_name}")
                columns = cursor.fetchall()
            conn.close()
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
            conn = self._get_conn()
            with conn.cursor() as cursor:
                cursor.execute(query)
                results = cursor.fetchall()
            conn.close()
            return json.dumps(results, default=str)
        except Exception as e:
            log_error(str(e))
            return f"Error executing query: {str(e)}"

    def get_prompt_instructions(self) -> str:
        return (
            "Write a valid, read-only MySQL SELECT query.\n"
            "Return ONLY the raw SQL query string, no explanation, no markdown formatting."
        )
