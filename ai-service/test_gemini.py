import os
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables
load_dotenv()

api_key = os.getenv('GEMINI_API_KEY')

if not api_key:
    print("❌ ERROR: GEMINI_API_KEY not found in .env file!")
    exit(1)

print("✅ Gemini API Key found")
print(f"   Key starts with: {api_key[:20]}...")
print(f"   Key length: {len(api_key)} characters")
print()

# Test Gemini API
print("🔍 Testing Google Gemini API connection...")
print()

try:
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    # Try a minimal API call
    response = model.generate_content("Say 'Hello' in one word")
    
    print("✅ SUCCESS! Google Gemini API is working!")
    print(f"   Response: {response.text}")
    print()
    print("🎉 Your Gemini API is ACTIVE and FREE!")
    print()
    print("📊 Free Tier Limits:")
    print("   - 15 requests per minute")
    print("   - 1,500 requests per day")
    print("   - Perfect for your project!")
    
except Exception as e:
    error_message = str(e)
    print("❌ ERROR: Gemini API call failed!")
    print(f"   Error: {error_message}")
    print()
    
    if "API_KEY_INVALID" in error_message or "invalid" in error_message.lower():
        print("🔑 INVALID API KEY!")
        print()
        print("Your API key might be:")
        print("   - Incorrect")
        print("   - Expired")
        print("   - Not activated yet")
        print()
        print("📋 How to fix:")
        print("   1. Go to: https://aistudio.google.com/app/apikey")
        print("   2. Create a new API key")
        print("   3. Copy it")
        print("   4. Paste it in .env file:")
        print("      GEMINI_API_KEY=your_key_here")
    else:
        print("🌐 OTHER ERROR!")
        print()
        print("Possible causes:")
        print("   - Internet connection issue")
        print("   - Gemini service temporarily down")
        print("   - Firewall blocking the request")

print()
print("=" * 60)
print("Get your free Gemini API key at:")
print("   https://aistudio.google.com/app/apikey")
print("=" * 60)
