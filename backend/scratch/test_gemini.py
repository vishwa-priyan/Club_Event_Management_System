import os
import sys

# Ensure backend directory is in python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core.config import settings
import google.generativeai as genai

print(f"Loaded API Key: {settings.GEMINI_API_KEY}")

genai.configure(api_key=settings.GEMINI_API_KEY)

try:
    for model_name in ['gemini-2.5-flash']:
        print(f"Testing model: {model_name}...")
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Say hello")
        print(f"Response text for {model_name}:")
        print(response.text)
except Exception as e:
    print("Error occurred:")
    print(e)
