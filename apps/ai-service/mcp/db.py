import os
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

# Load .env from the root of the ai-service
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
load_dotenv(env_path)

def get_connection():
    """Establishes and returns a connection to the primary PostgreSQL database."""
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise ValueError("DATABASE_URL not found in .env")
    
    return psycopg2.connect(database_url, cursor_factory=RealDictCursor)

def get_tenant_connection(tenant_id: str):
    """Securely fetches tenant database credentials and connects directly to it."""
    # 1. Connect to the primary DB
    primary_conn = get_connection()
    try:
        with primary_conn.cursor() as cursor:
            # Look up tenant and its database connection
            # We join Tenant and DatabaseConnection on tenantId (uuid)
            cursor.execute("""
                SELECT dc.host, dc.port, dc."databaseName", dc.username, dc."encryptedPassword", dc."sslEnabled"
                FROM "DatabaseConnection" dc
                JOIN "Tenant" t ON dc."tenantId" = t.id
                WHERE t.slug = %s OR t.id = %s
            """, (tenant_id, tenant_id))
            
            row = cursor.fetchone()
            
        if not row:
            raise ValueError(f"No DatabaseConnection found for tenant: {tenant_id}")
            
        # In a real system, encryptedPassword would be decrypted here.
        # For this sprint, we assume it's usable or mock. 
        password = row["encryptedPassword"]
        if password == "encrypted_db_password":
            # For local dev seed fallback, we'll just connect to the main DB 
            # if we see the mock password, to ensure the app doesn't crash 
            # if they haven't set up real tenant DBs.
            # But normally we'd construct the connection string:
            pass

        # If they actually provided real credentials in their seed (not local fallback)
        if row["host"] != "db.acmecorp.com":
            dsn = f"dbname='{row['databaseName']}' user='{row['username']}' password='{password}' host='{row['host']}' port='{row['port']}'"
            if row["sslEnabled"]:
                dsn += " sslmode='require'"
            return psycopg2.connect(dsn, cursor_factory=RealDictCursor)
        else:
            # Fallback to main DB for the dummy 'acme' seed
            return psycopg2.connect(os.getenv("DATABASE_URL"), cursor_factory=RealDictCursor)
            
    finally:
        primary_conn.close()
