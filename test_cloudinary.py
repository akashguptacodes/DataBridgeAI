import os
from dotenv import load_dotenv

env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "apps", "ai-service", ".env")
load_dotenv(env_path)

url = os.getenv("CLOUDINARY_URL", "").strip('"').replace("cloudinary://", "")
if url:
    api_key_secret, cloud_name = url.split('@')
    api_key, api_secret = api_key_secret.split(':')
    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret
    )

try:
    print("API Key:", cloudinary.config().api_key)
except Exception as e:
    print("Error:", e)
