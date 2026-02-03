import os
from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables
load_dotenv()

api_key = os.getenv('OPENAI_API_KEY')

if not api_key:
    print("❌ ERROR: OPENAI_API_KEY not found in .env file!")
    exit(1)

print("✅ API Key found")
print(f"   Key starts with: {api_key[:20]}...")
print(f"   Key length: {len(api_key)} characters")
print()

# Try to make a simple API call to check quota
print("🔍 Testing OpenAI API connection...")
print()

try:
    client = OpenAI(api_key=api_key)
    
    # Try a minimal API call
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": "Hi"}],
        max_tokens=5
    )
    
    print("✅ SUCCESS! OpenAI API is working!")
    print(f"   Response: {response.choices[0].message.content}")
    print()
    print("📊 Your API quota is ACTIVE and working!")
    
except Exception as e:
    error_message = str(e)
    print("❌ ERROR: API call failed!")
    print(f"   Error: {error_message}")
    print()
    
    # Check for specific quota errors
    if "quota" in error_message.lower() or "429" in error_message:
        print("🚨 QUOTA EXCEEDED!")
        print()
        print("Your OpenAI API quota has been exceeded.")
        print()
        print("📋 How to fix:")
        print("   1. Go to: https://platform.openai.com/account/billing")
        print("   2. Add a payment method")
        print("   3. Add credits (minimum $5 recommended)")
        print("   4. Wait a few minutes for activation")
        print()
        print("💡 Check your current usage:")
        print("   - Usage: https://platform.openai.com/account/usage")
        print("   - Limits: https://platform.openai.com/account/limits")
        
    elif "invalid" in error_message.lower() or "api_key" in error_message.lower():
        print("🔑 INVALID API KEY!")
        print()
        print("Your API key might be:")
        print("   - Expired")
        print("   - Revoked")
        print("   - Incorrect")
        print()
        print("📋 How to fix:")
        print("   1. Go to: https://platform.openai.com/api-keys")
        print("   2. Create a new API key")
        print("   3. Update your .env file with the new key")
        
    elif "model" in error_message.lower() or "gpt-4" in error_message.lower():
        print("🤖 MODEL ACCESS ERROR!")
        print()
        print("You don't have access to the gpt-4o-mini model.")
        print()
        print("📋 Try these models instead:")
        print("   - gpt-3.5-turbo (faster, cheaper)")
        print("   - gpt-4o-mini (if you have access)")
        
    else:
        print("🌐 NETWORK/OTHER ERROR!")
        print()
        print("Possible causes:")
        print("   - Internet connection issue")
        print("   - OpenAI service is down")
        print("   - Firewall blocking the request")
        print()
        print("📋 Check:")
        print("   - https://status.openai.com/")
        print("   - Your internet connection")

print()
print("=" * 60)
print("For more information, visit:")
print("   Account: https://platform.openai.com/account")
print("   Billing: https://platform.openai.com/account/billing")
print("   Usage:   https://platform.openai.com/account/usage")
print("=" * 60)
