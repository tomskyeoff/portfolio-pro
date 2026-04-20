#!/usr/bin/env python3
"""
Studio SKYE Backend API Tests
Tests the contact form endpoint and basic API functionality.
"""

import requests
import json
import sys
from typing import Dict, Any

# Backend URL from frontend/.env
BACKEND_URL = "https://portfolio-pro-921.preview.emergentagent.com"
API_BASE = f"{BACKEND_URL}/api"

def test_api_root():
    """Test GET /api/ - should return 200 with Studio SKYE API message"""
    print("\n=== Testing GET /api/ ===")
    try:
        response = requests.get(f"{API_BASE}/", timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("message") == "Studio SKYE API":
                print("✅ API root endpoint working correctly")
                return True
            else:
                print(f"❌ Unexpected message: {data.get('message')}")
                return False
        else:
            print(f"❌ Expected 200, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing API root: {e}")
        return False

def test_contact_valid_payload():
    """Test POST /api/contact with valid payload - should return 503 (Brevo not configured)"""
    print("\n=== Testing POST /api/contact with valid payload ===")
    
    payload = {
        "name": "Jean Test",
        "email": "jean.test@example.com",
        "subject": "Test inquiry",
        "projectType": "Photographie",
        "message": "Ceci est un message de test long d'au moins 10 caractères."
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/contact",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 503:
            data = response.json()
            detail = data.get("detail", "")
            if "lestudioskye@gmail.com" in detail and "configuré" in detail:
                print("✅ Graceful degradation working - returns 503 with French message")
                return True
            else:
                print(f"❌ Expected French message with lestudioskye@gmail.com, got: {detail}")
                return False
        else:
            print(f"❌ Expected 503, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing valid contact payload: {e}")
        return False

def test_contact_invalid_email():
    """Test POST /api/contact with invalid email - should return 422"""
    print("\n=== Testing POST /api/contact with invalid email ===")
    
    payload = {
        "name": "Bob",
        "email": "not-an-email",
        "subject": "x",
        "projectType": "x",
        "message": "1234567890 long enough"
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/contact",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 422:
            print("✅ Email validation working - returns 422 for invalid email")
            return True
        else:
            print(f"❌ Expected 422, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing invalid email: {e}")
        return False

def test_contact_missing_message():
    """Test POST /api/contact with missing required field message - should return 422"""
    print("\n=== Testing POST /api/contact with missing message ===")
    
    payload = {
        "name": "Bob",
        "email": "bob@example.com"
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/contact",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 422:
            print("✅ Message field validation working - returns 422 for missing message")
            return True
        else:
            print(f"❌ Expected 422, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing missing message: {e}")
        return False

def test_contact_short_message():
    """Test POST /api/contact with message too short - should return 422"""
    print("\n=== Testing POST /api/contact with short message ===")
    
    payload = {
        "name": "Bob",
        "email": "bob@example.com",
        "message": "short"
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/contact",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 422:
            print("✅ Message length validation working - returns 422 for short message")
            return True
        else:
            print(f"❌ Expected 422, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing short message: {e}")
        return False

def test_contact_missing_name():
    """Test POST /api/contact with missing name - should return 422"""
    print("\n=== Testing POST /api/contact with missing name ===")
    
    payload = {
        "email": "bob@example.com",
        "message": "A long enough message here."
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/contact",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 422:
            print("✅ Name field validation working - returns 422 for missing name")
            return True
        else:
            print(f"❌ Expected 422, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing missing name: {e}")
        return False

def main():
    """Run all tests and report results"""
    print("🚀 Starting Studio SKYE Backend API Tests")
    print(f"Testing against: {API_BASE}")
    
    tests = [
        ("API Root", test_api_root),
        ("Contact Valid Payload", test_contact_valid_payload),
        ("Contact Invalid Email", test_contact_invalid_email),
        ("Contact Missing Message", test_contact_missing_message),
        ("Contact Short Message", test_contact_short_message),
        ("Contact Missing Name", test_contact_missing_name),
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            results.append((test_name, False))
    
    print("\n" + "="*60)
    print("📊 TEST RESULTS SUMMARY")
    print("="*60)
    
    passed = 0
    failed = 0
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
        if result:
            passed += 1
        else:
            failed += 1
    
    print(f"\nTotal: {len(results)} tests")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    
    if failed == 0:
        print("\n🎉 All tests passed!")
        return 0
    else:
        print(f"\n⚠️  {failed} test(s) failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())