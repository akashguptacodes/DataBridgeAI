import os
import uuid
import matplotlib.pyplot as plt
import pandas as pd
import cloudinary
import cloudinary.uploader
from dotenv import load_dotenv

# Load .env file explicitly so os.environ gets populated for MCP subprocesses
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
load_dotenv(env_path)

# Manually parse URL to ensure it always works
url = os.getenv("CLOUDINARY_URL", "").strip('"').replace("cloudinary://", "")
if url:
    api_key_secret, cloud_name = url.split('@')
    api_key, api_secret = api_key_secret.split(':')
    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret
    )

CHART_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "temp", "charts")
os.makedirs(CHART_DIR, exist_ok=True)

def generate_chart(chart_type: str, title: str, data: list, x_column: str, y_column: str) -> dict:
    if not data:
        return {"error": "Empty data provided."}
    if chart_type not in ["bar", "line", "pie"]:
        return {"error": f"Unsupported chart type: {chart_type}"}
    if not x_column or not y_column:
        return {"error": "Missing x_column or y_column."}
        
    df = pd.DataFrame(data)
    if x_column not in df.columns or y_column not in df.columns:
        return {"error": f"Columns '{x_column}' or '{y_column}' not found in data."}
        
    plt.figure(figsize=(8, 6))
    
    try:
        if chart_type == "bar":
            plt.bar(df[x_column], df[y_column])
        elif chart_type == "line":
            plt.plot(df[x_column], df[y_column], marker='o')
        elif chart_type == "pie":
            plt.pie(df[y_column], labels=df[x_column], autopct='%1.1f%%')
            
        plt.title(title)
        if chart_type != "pie":
            plt.xlabel(x_column)
            plt.ylabel(y_column)
            plt.xticks(rotation=45, ha='right')
            
        plt.tight_layout()
        
        filename = f"{uuid.uuid4().hex}.png"
        filepath = os.path.join(CHART_DIR, filename)
        plt.savefig(filepath)
        plt.close()
        
        # Upload to Cloudinary
        upload_result = cloudinary.uploader.upload(filepath, folder="databridgeai/charts")
        
        # Delete local file after upload
        if os.path.exists(filepath):
            os.remove(filepath)
            
        return {
            "chart_type": chart_type,
            "title": title,
            "image_path": upload_result.get("secure_url")
        }
    except Exception as e:
        plt.close()
        return {"error": f"Failed to generate chart: {e}"}
