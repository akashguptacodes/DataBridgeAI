import os
import requests
from dotenv import load_dotenv

load_dotenv('.env')
key = os.getenv('GEMINI_API_KEY')
r = requests.get(f'https://generativelanguage.googleapis.com/v1beta/models?key={key}')
print("Available Models:")
for m in r.json().get('models', []):
    if 'embed' in m['name'].lower():
        print(m['name'])
