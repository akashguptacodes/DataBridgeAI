import json
import time
import psycopg2
import sys
from db import get_connection, get_tenant_connection

def log_error(msg: str):
    # Print errors to stderr so it doesn't break the MCP stdio protocol
    print(f"Errors: {msg}", file=sys.stderr)

def log_info(msg: str):
    # Print info to stderr
    print(msg, file=sys.stderr)

def is_safe_query(sql: str) -> bool:
    """Validates that the query only contains SELECT statements."""
    forbidden_keywords = ["INSERT", "UPDATE", "DELETE", "DROP", "ALTER", "TRUNCATE", "CREATE", "GRANT", "REVOKE"]
    sql_upper = sql.upper()
    
    for word in forbidden_keywords:
        if word in sql_upper:
            return False
    return True

def list_tables(tenant_id: str) -> str:
    start_time = time.time()
    try:
        conn = get_tenant_connection(tenant_id)
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public'
            """)
            tables = cursor.fetchall()
            
        conn.close()
        exec_time = time.time() - start_time
        log_info(f"Tool Executed: list_tables (Execution Time: {exec_time:.2f}s)")
        
        return json.dumps(tables, default=str)
        
    except psycopg2.Error as e:
        log_error(str(e))
        return f"Database error: {str(e)}"
    except Exception as e:
        log_error(str(e))
        return f"Error: {str(e)}"

def describe_table(tenant_id: str, table_name: str) -> str:
    start_time = time.time()
    try:
        conn = get_tenant_connection(tenant_id)
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT column_name, data_type, is_nullable
                FROM information_schema.columns
                WHERE table_name = %s
            """, (table_name,))
            columns = cursor.fetchall()
            
        conn.close()
        exec_time = time.time() - start_time
        log_info(f"Tool Executed: describe_table for '{table_name}' (Execution Time: {exec_time:.2f}s)")
        
        if not columns:
            return f"Table not found: {table_name}"
            
        return json.dumps(columns, default=str)
        
    except Exception as e:
        log_error(str(e))
        return f"Error: {str(e)}"

def execute_query(tenant_id: str, sql: str) -> str:
    start_time = time.time()
    
    if not is_safe_query(sql):
        log_error("Invalid SQL - Only SELECT allowed")
        return "Error: Invalid SQL. Only SELECT queries are permitted."
        
    try:
        conn = get_tenant_connection(tenant_id)
        with conn.cursor() as cursor:
            cursor.execute(sql)
            results = cursor.fetchall()
            
        conn.close()
        exec_time = time.time() - start_time
        log_info(f"Tool Executed: execute_query (Execution Time: {exec_time:.2f}s)")
        
        return json.dumps(results, default=str)
        
    except Exception as e:
        log_error(str(e))
        return f"Error executing query: {str(e)}"
