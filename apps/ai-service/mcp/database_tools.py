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
        adapter = get_tenant_connection(tenant_id)
        result = adapter.list_tables()
        
        exec_time = time.time() - start_time
        log_info(f"Tool Executed: list_tables (Execution Time: {exec_time:.2f}s)")
        
        return result
        
    except Exception as e:
        log_error(str(e))
        return f"Error: {str(e)}"

def describe_table(tenant_id: str, table_name: str) -> str:
    start_time = time.time()
    try:
        adapter = get_tenant_connection(tenant_id)
        result = adapter.describe_table(table_name)
        
        exec_time = time.time() - start_time
        log_info(f"Tool Executed: describe_table for '{table_name}' (Execution Time: {exec_time:.2f}s)")
        
        return result
        
    except Exception as e:
        log_error(str(e))
        return f"Error: {str(e)}"

def execute_query(tenant_id: str, sql: str) -> str:
    start_time = time.time()
        
    try:
        adapter = get_tenant_connection(tenant_id)
        result = adapter.execute_query(sql)
        
        exec_time = time.time() - start_time
        log_info(f"Tool Executed: execute_query (Execution Time: {exec_time:.2f}s)")
        
        return result
        
    except Exception as e:
        log_error(str(e))
        return f"Error executing query: {str(e)}"

def get_prompt_instructions(tenant_id: str) -> str:
    try:
        adapter = get_tenant_connection(tenant_id)
        return adapter.get_prompt_instructions()
    except Exception as e:
        log_error(str(e))
        return "Error getting prompt instructions."
