"""
Quick test script to verify AI service is working correctly
Run this after starting the AI service with: python main.py
"""

import requests
import json

BASE_URL = "http://localhost:8000/api/ai"

def test_health():
    """Test health endpoint"""
    print("🔍 Testing Health Endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print("✅ Health check passed!")
            print(json.dumps(response.json(), indent=2))
            return True
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_generate_mom():
    """Test MoM generation"""
    print("\n🔍 Testing MoM Generation...")
    try:
        data = {
            "transcript": "We discussed the new feature implementation. John suggested using microservices architecture. Sarah agreed and mentioned security concerns. We decided to proceed with the microservices approach and assigned John to lead the implementation.",
            "chat_messages": [
                {"sender": "Alice", "message": "What about the deadline?"},
                {"sender": "John", "message": "We can complete it in 2 weeks"}
            ],
            "notes": "Important meeting about architecture decisions",
            "participants": ["Alice", "Bob", "John", "Sarah"],
            "duration": 1800
        }
        
        response = requests.post(f"{BASE_URL}/generate-mom", json=data)
        if response.status_code == 200:
            print("✅ MoM generation passed!")
            result = response.json()
            print(f"Executive Summary: {result['mom']['executive_summary'][:100]}...")
            return True
        else:
            print(f"❌ MoM generation failed: {response.status_code}")
            print(response.text)
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_extract_decisions():
    """Test decision extraction"""
    print("\n🔍 Testing Decision Extraction...")
    try:
        data = {
            "transcript": "After lengthy discussion, we decided to use React for the frontend. The team agreed to migrate to MongoDB for better scalability.",
            "notes": "Architecture decisions made",
            "participants": ["Alice", "Bob", "John"]
        }
        
        response = requests.post(f"{BASE_URL}/extract-decisions", json=data)
        if response.status_code == 200:
            print("✅ Decision extraction passed!")
            result = response.json()
            print(f"Found {len(result['decisions'])} decisions")
            return True
        else:
            print(f"❌ Decision extraction failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_recommend_actions():
    """Test action recommendations"""
    print("\n🔍 Testing Action Recommendations...")
    try:
        data = {
            "meeting_transcript": "We need to implement the new feature and update documentation. Also need to fix the reported bugs.",
            "meeting_context": "Sprint planning meeting",
            "participants": [
                {"name": "Alice", "role": "Frontend Developer", "email": "alice@example.com"},
                {"name": "Bob", "role": "Backend Developer", "email": "bob@example.com"}
            ]
        }
        
        response = requests.post(f"{BASE_URL}/recommend-actions", json=data)
        if response.status_code == 200:
            print("✅ Action recommendations passed!")
            result = response.json()
            print(f"Found {len(result['recommended_actions'])} recommendations")
            return True
        else:
            print(f"❌ Action recommendations failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def run_tests():
    """Run all tests"""
    print("=" * 60)
    print("🚀 AI Service Test Suite")
    print("=" * 60)
    
    results = []
    
    # Test 1: Health
    results.append(("Health Check", test_health()))
    
    # Test 2: MoM Generation
    results.append(("MoM Generation", test_generate_mom()))
    
    # Test 3: Decision Extraction
    results.append(("Decision Extraction", test_extract_decisions()))
    
    # Test 4: Action Recommendations
    results.append(("Action Recommendations", test_recommend_actions()))
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 Test Summary")
    print("=" * 60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All tests passed! AI service is working correctly.")
    else:
        print(f"\n⚠️ {total - passed} test(s) failed. Check the AI service logs.")
    
    print("=" * 60)

if __name__ == "__main__":
    run_tests()
