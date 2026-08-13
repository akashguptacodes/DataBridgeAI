import os
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv
from adapters import DatabaseAdapter, PostgresAdapter, MySQLAdapter, MongoDBAdapter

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
            cursor.execute("""
                SELECT dc."databaseType", dc.host, dc.port, dc."databaseName", dc.username, dc."encryptedPassword", dc."sslEnabled"
                FROM "DatabaseConnection" dc
                JOIN "Tenant" t ON dc."tenantId" = t.id
                WHERE t.slug = %s OR t.id = %s
            """, (tenant_id, tenant_id))
            
            row = cursor.fetchone()
            
        if not row:
            raise ValueError(f"No DatabaseConnection found for tenant: {tenant_id}")
            
        password = row["encryptedPassword"]
        db_type = row.get("databaseType", "POSTGRES")
        
        # Local fallback if they didn't really configure it
        if row["host"] == "db.acmecorp.com" or password == "encrypted_db_password":
            return PostgresAdapter(os.getenv("DATABASE_URL"))
            
        if db_type == "POSTGRES":
            dsn = f"dbname='{row['databaseName']}' user='{row['username']}' password='{password}' host='{row['host']}' port='{row['port']}'"
            if row["sslEnabled"]:
                dsn += " sslmode='require'"
            return PostgresAdapter(dsn)
            
        elif db_type == "MYSQL":
            return MySQLAdapter(
                host=row["host"],
                port=row["port"],
                user=row["username"],
                password=password,
                db=row["databaseName"]
            )
            
        elif db_type == "MONGODB":
            # Reconstruct MongoDB URI
            protocol = "mongodb+srv" if row["port"] == 27017 and "mongodb.net" in row["host"] else "mongodb"
            uri = f"{protocol}://{row['username']}:{password}@{row['host']}/"
            if row["sslEnabled"] and "mongodb+srv" not in protocol:
                uri += "?tls=true"
            return MongoDBAdapter(uri=uri, db_name=row["databaseName"])
            
        else:
            raise ValueError(f"Unsupported database type: {db_type}")
            
    finally:
        primary_conn.close()
