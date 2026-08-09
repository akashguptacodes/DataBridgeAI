import os
from openai import OpenAI
from dotenv import load_dotenv

# Load env file
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), ".env")
load_dotenv(env_path)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY is missing from the .env file")

# We use the standard OpenAI client to talk to Gemini's OpenAI-compatible API
# This is explicitly requested in the design.
llm_client = OpenAI(
    api_key=GEMINI_API_KEY,
    base_url="https://generativelanguage.googleapis.com/v1beta/openai/"
)

# Standardize the model name
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
