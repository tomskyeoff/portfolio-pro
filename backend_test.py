#!/usr/bin/env python3
"""
Comprehensive backend testing for Studio SKYE admin panel CRUD + auth endpoints.
Tests authentication, public reads, protected admin CRUD, uploads, and validation.
"""

import requests
import json
import io
import os
from pathlib import Path

# Base URL from frontend .env
BASE_URL = "https://portfolio-pro-921.preview.emergentagent.com/api"

# Test credentials (seeded)
ADMIN_EMAIL = "lestudioskye@gmail.com"
ADMIN_PASSWORD = "Cobras1er@."

class TestResults:
    def __init__(self):
        self.passed = 0
        self.failed = 0
        self.results = []
    
    def add_result(self, test_name, passed, details=""):
        self.results.append({
            "test": test_name,
            "passed": passed,
            "details": details
        })
        if passed:
            self.passed += 1
        else:
            self.failed += 1
        
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status}: {test_name}")
        if details:
            print(f"    {details}")
    
    def summary(self):
        print(f"\n=== TEST SUMMARY ===")
        print(f"Total: {self.passed + self.failed}")
        print(f"Passed: {self.passed}")
        print(f"Failed: {self.failed}")
        return self.failed == 0

def test_auth_endpoints():
    """Test authentication endpoints"""
    results = TestResults()
    
    # Test 1: Valid login
    try:
        response = requests.post(f"{BASE_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            data = response.json()
            if "token" in data and "email" in data and data["email"] == ADMIN_EMAIL:
                results.add_result("POST /admin/login - Valid credentials", True, f"Got token and email: {data['email']}")
                token = data["token"]
            else:
                results.add_result("POST /admin/login - Valid credentials", False, f"Missing token/email in response: {data}")
                return results, None
        else:
            results.add_result("POST /admin/login - Valid credentials", False, f"Status {response.status_code}: {response.text}")
            return results, None
    except Exception as e:
        results.add_result("POST /admin/login - Valid credentials", False, f"Exception: {e}")
        return results, None
    
    # Test 2: Wrong password
    try:
        response = requests.post(f"{BASE_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": "wrongpassword"
        })
        if response.status_code == 401:
            results.add_result("POST /admin/login - Wrong password", True, "Correctly returned 401")
        else:
            results.add_result("POST /admin/login - Wrong password", False, f"Expected 401, got {response.status_code}")
    except Exception as e:
        results.add_result("POST /admin/login - Wrong password", False, f"Exception: {e}")
    
    # Test 3: Wrong email
    try:
        response = requests.post(f"{BASE_URL}/admin/login", json={
            "email": "wrong@email.com",
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 401:
            results.add_result("POST /admin/login - Wrong email", True, "Correctly returned 401")
        else:
            results.add_result("POST /admin/login - Wrong email", False, f"Expected 401, got {response.status_code}")
    except Exception as e:
        results.add_result("POST /admin/login - Wrong email", False, f"Exception: {e}")
    
    # Test 4: GET /admin/me without token
    try:
        response = requests.get(f"{BASE_URL}/admin/me")
        if response.status_code == 401:
            results.add_result("GET /admin/me - No token", True, "Correctly returned 401")
        else:
            results.add_result("GET /admin/me - No token", False, f"Expected 401, got {response.status_code}")
    except Exception as e:
        results.add_result("GET /admin/me - No token", False, f"Exception: {e}")
    
    # Test 5: GET /admin/me with valid token
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(f"{BASE_URL}/admin/me", headers=headers)
        if response.status_code == 200:
            data = response.json()
            if "email" in data and data["email"] == ADMIN_EMAIL:
                results.add_result("GET /admin/me - Valid token", True, f"Got email: {data['email']}")
            else:
                results.add_result("GET /admin/me - Valid token", False, f"Missing/wrong email in response: {data}")
        else:
            results.add_result("GET /admin/me - Valid token", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("GET /admin/me - Valid token", False, f"Exception: {e}")
    
    # Test 6: GET /admin/me with invalid token
    try:
        headers = {"Authorization": "Bearer invalid_token"}
        response = requests.get(f"{BASE_URL}/admin/me", headers=headers)
        if response.status_code == 401:
            results.add_result("GET /admin/me - Invalid token", True, "Correctly returned 401")
        else:
            results.add_result("GET /admin/me - Invalid token", False, f"Expected 401, got {response.status_code}")
    except Exception as e:
        results.add_result("GET /admin/me - Invalid token", False, f"Exception: {e}")
    
    return results, token

def test_public_endpoints():
    """Test public (unauthenticated) read endpoints"""
    results = TestResults()
    
    # Test 1: GET /studio
    try:
        response = requests.get(f"{BASE_URL}/studio")
        if response.status_code == 200:
            data = response.json()
            required_fields = ["name", "tagline", "about", "email", "instagram"]
            if all(field in data for field in required_fields):
                results.add_result("GET /studio", True, f"Got studio info with all required fields")
            else:
                missing = [f for f in required_fields if f not in data]
                results.add_result("GET /studio", False, f"Missing fields: {missing}")
        else:
            results.add_result("GET /studio", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("GET /studio", False, f"Exception: {e}")
    
    # Test 2: GET /services
    try:
        response = requests.get(f"{BASE_URL}/services")
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) == 4:
                results.add_result("GET /services", True, f"Got {len(data)} services (expected 4)")
            else:
                results.add_result("GET /services", False, f"Expected array of 4 services, got: {type(data)} with {len(data) if isinstance(data, list) else 'N/A'} items")
        else:
            results.add_result("GET /services", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("GET /services", False, f"Exception: {e}")
    
    # Test 3: GET /photo-categories
    try:
        response = requests.get(f"{BASE_URL}/photo-categories")
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) == 5:
                expected_names = ["Portrait", "Éditorial", "Street", "Architecture", "Reportage"]
                actual_names = [cat.get("name") for cat in data]
                if all(name in actual_names for name in expected_names):
                    results.add_result("GET /photo-categories", True, f"Got {len(data)} categories with correct names")
                else:
                    results.add_result("GET /photo-categories", False, f"Missing expected category names. Got: {actual_names}")
            else:
                results.add_result("GET /photo-categories", False, f"Expected array of 5 categories, got: {len(data) if isinstance(data, list) else 'N/A'}")
        else:
            results.add_result("GET /photo-categories", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("GET /photo-categories", False, f"Exception: {e}")
    
    # Test 4: GET /photographs
    try:
        response = requests.get(f"{BASE_URL}/photographs")
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) == 12:
                # Check first item has required fields
                if data and all(field in data[0] for field in ["id", "title", "src", "category", "project", "appareil", "objectif", "iso", "lut", "code"]):
                    results.add_result("GET /photographs", True, f"Got {len(data)} photographs with all required fields")
                else:
                    results.add_result("GET /photographs", False, f"Missing required fields in photograph items")
            else:
                results.add_result("GET /photographs", False, f"Expected array of 12 photographs, got: {len(data) if isinstance(data, list) else 'N/A'}")
        else:
            results.add_result("GET /photographs", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("GET /photographs", False, f"Exception: {e}")
    
    # Test 5: GET /videos
    try:
        response = requests.get(f"{BASE_URL}/videos")
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) == 6:
                results.add_result("GET /videos", True, f"Got {len(data)} videos (expected 6)")
            else:
                results.add_result("GET /videos", False, f"Expected array of 6 videos, got: {len(data) if isinstance(data, list) else 'N/A'}")
        else:
            results.add_result("GET /videos", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("GET /videos", False, f"Exception: {e}")
    
    # Test 6: GET /graphics
    try:
        response = requests.get(f"{BASE_URL}/graphics")
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) == 8:
                # Check first item has required fields
                if data and all(field in data[0] for field in ["id", "title", "src", "type", "client", "date", "software", "theme", "description", "code"]):
                    results.add_result("GET /graphics", True, f"Got {len(data)} graphics with all required fields")
                else:
                    results.add_result("GET /graphics", False, f"Missing required fields in graphic items")
            else:
                results.add_result("GET /graphics", False, f"Expected array of 8 graphics, got: {len(data) if isinstance(data, list) else 'N/A'}")
        else:
            results.add_result("GET /graphics", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("GET /graphics", False, f"Exception: {e}")
    
    # Test 7: GET /graphics/{id} - get first graphic ID and test individual fetch
    try:
        # First get all graphics to get an ID
        response = requests.get(f"{BASE_URL}/graphics")
        if response.status_code == 200:
            graphics = response.json()
            if graphics:
                graphic_id = graphics[0]["id"]
                # Test individual graphic fetch
                response = requests.get(f"{BASE_URL}/graphics/{graphic_id}")
                if response.status_code == 200:
                    data = response.json()
                    if "id" in data and data["id"] == graphic_id:
                        results.add_result("GET /graphics/{id} - Valid ID", True, f"Got graphic with ID: {graphic_id}")
                    else:
                        results.add_result("GET /graphics/{id} - Valid ID", False, f"ID mismatch in response")
                else:
                    results.add_result("GET /graphics/{id} - Valid ID", False, f"Status {response.status_code}: {response.text}")
                
                # Test with invalid ID
                response = requests.get(f"{BASE_URL}/graphics/invalid-id")
                if response.status_code == 404:
                    results.add_result("GET /graphics/{id} - Invalid ID", True, "Correctly returned 404")
                else:
                    results.add_result("GET /graphics/{id} - Invalid ID", False, f"Expected 404, got {response.status_code}")
            else:
                results.add_result("GET /graphics/{id}", False, "No graphics found to test individual fetch")
        else:
            results.add_result("GET /graphics/{id}", False, "Could not fetch graphics list for ID test")
    except Exception as e:
        results.add_result("GET /graphics/{id}", False, f"Exception: {e}")
    
    return results

def test_admin_crud(token):
    """Test protected admin CRUD endpoints"""
    results = TestResults()
    headers = {"Authorization": f"Bearer {token}"}
    
    # Store original studio info for restoration
    original_studio = None
    
    # Test 1: Studio CRUD
    try:
        # Get original studio info
        response = requests.get(f"{BASE_URL}/studio")
        if response.status_code == 200:
            original_studio = response.json()
        
        # Update studio
        test_studio = {
            "name": "TEST STUDIO",
            "tagline": "Test tagline",
            "about": "Test about section",
            "email": "test@example.com",
            "instagram": "https://instagram.com/test"
        }
        response = requests.put(f"{BASE_URL}/admin/studio", json=test_studio, headers=headers)
        if response.status_code == 200:
            # Verify update
            response = requests.get(f"{BASE_URL}/studio")
            if response.status_code == 200:
                data = response.json()
                if data.get("name") == "TEST STUDIO":
                    results.add_result("PUT /admin/studio", True, "Studio info updated successfully")
                else:
                    results.add_result("PUT /admin/studio", False, f"Studio not updated correctly: {data}")
            else:
                results.add_result("PUT /admin/studio", False, "Could not verify studio update")
        else:
            results.add_result("PUT /admin/studio", False, f"Status {response.status_code}: {response.text}")
        
        # Restore original studio info
        if original_studio:
            requests.put(f"{BASE_URL}/admin/studio", json=original_studio, headers=headers)
    except Exception as e:
        results.add_result("PUT /admin/studio", False, f"Exception: {e}")
    
    # Test 2: Services CRUD
    created_service_id = None
    try:
        # Create service
        new_service = {
            "code": "TEST",
            "title": "Test Service",
            "desc": "Test service description",
            "order": 999
        }
        response = requests.post(f"{BASE_URL}/admin/services", json=new_service, headers=headers)
        if response.status_code == 200:
            data = response.json()
            if "id" in data and data["title"] == "Test Service":
                created_service_id = data["id"]
                results.add_result("POST /admin/services", True, f"Service created with ID: {created_service_id}")
                
                # Update service
                update_data = {
                    "code": "TEST2",
                    "title": "Updated Test Service",
                    "desc": "Updated description",
                    "order": 998
                }
                response = requests.put(f"{BASE_URL}/admin/services/{created_service_id}", json=update_data, headers=headers)
                if response.status_code == 200:
                    results.add_result("PUT /admin/services/{id}", True, "Service updated successfully")
                else:
                    results.add_result("PUT /admin/services/{id}", False, f"Status {response.status_code}: {response.text}")
                
                # Delete service
                response = requests.delete(f"{BASE_URL}/admin/services/{created_service_id}", headers=headers)
                if response.status_code == 200:
                    results.add_result("DELETE /admin/services/{id}", True, "Service deleted successfully")
                    created_service_id = None  # Mark as cleaned up
                else:
                    results.add_result("DELETE /admin/services/{id}", False, f"Status {response.status_code}: {response.text}")
            else:
                results.add_result("POST /admin/services", False, f"Invalid response: {data}")
        else:
            results.add_result("POST /admin/services", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("Services CRUD", False, f"Exception: {e}")
    finally:
        # Cleanup
        if created_service_id:
            try:
                requests.delete(f"{BASE_URL}/admin/services/{created_service_id}", headers=headers)
            except:
                pass
    
    # Test 3: Photo Categories CRUD
    created_category_id = None
    try:
        # Create category
        new_category = {
            "name": "Test Category",
            "order": 999
        }
        response = requests.post(f"{BASE_URL}/admin/photo-categories", json=new_category, headers=headers)
        if response.status_code == 200:
            data = response.json()
            if "id" in data and data["name"] == "Test Category":
                created_category_id = data["id"]
                results.add_result("POST /admin/photo-categories", True, f"Category created with ID: {created_category_id}")
                
                # Update category
                update_data = {
                    "name": "Updated Test Category",
                    "order": 998
                }
                response = requests.put(f"{BASE_URL}/admin/photo-categories/{created_category_id}", json=update_data, headers=headers)
                if response.status_code == 200:
                    results.add_result("PUT /admin/photo-categories/{id}", True, "Category updated successfully")
                else:
                    results.add_result("PUT /admin/photo-categories/{id}", False, f"Status {response.status_code}: {response.text}")
                
                # Delete category
                response = requests.delete(f"{BASE_URL}/admin/photo-categories/{created_category_id}", headers=headers)
                if response.status_code == 200:
                    results.add_result("DELETE /admin/photo-categories/{id}", True, "Category deleted successfully")
                    created_category_id = None
                else:
                    results.add_result("DELETE /admin/photo-categories/{id}", False, f"Status {response.status_code}: {response.text}")
            else:
                results.add_result("POST /admin/photo-categories", False, f"Invalid response: {data}")
        else:
            results.add_result("POST /admin/photo-categories", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("Photo Categories CRUD", False, f"Exception: {e}")
    finally:
        if created_category_id:
            try:
                requests.delete(f"{BASE_URL}/admin/photo-categories/{created_category_id}", headers=headers)
            except:
                pass
    
    # Test 4: Photographs CRUD
    created_photo_id = None
    try:
        # Create photograph
        new_photo = {
            "title": "Test Photo",
            "src": "https://example.com/test.jpg",
            "category": "Portrait"
        }
        response = requests.post(f"{BASE_URL}/admin/photographs", json=new_photo, headers=headers)
        if response.status_code == 200:
            data = response.json()
            if "id" in data and data["title"] == "Test Photo" and "code" in data:
                created_photo_id = data["id"]
                results.add_result("POST /admin/photographs", True, f"Photo created with ID: {created_photo_id}, code: {data['code']}")
                
                # Update photograph
                update_data = {
                    "title": "Updated Test Photo",
                    "src": "https://example.com/updated.jpg",
                    "category": "Street",
                    "project": "Test Project"
                }
                response = requests.put(f"{BASE_URL}/admin/photographs/{created_photo_id}", json=update_data, headers=headers)
                if response.status_code == 200:
                    results.add_result("PUT /admin/photographs/{id}", True, "Photo updated successfully")
                else:
                    results.add_result("PUT /admin/photographs/{id}", False, f"Status {response.status_code}: {response.text}")
                
                # Delete photograph
                response = requests.delete(f"{BASE_URL}/admin/photographs/{created_photo_id}", headers=headers)
                if response.status_code == 200:
                    results.add_result("DELETE /admin/photographs/{id}", True, "Photo deleted successfully")
                    created_photo_id = None
                else:
                    results.add_result("DELETE /admin/photographs/{id}", False, f"Status {response.status_code}: {response.text}")
            else:
                results.add_result("POST /admin/photographs", False, f"Invalid response: {data}")
        else:
            results.add_result("POST /admin/photographs", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("Photographs CRUD", False, f"Exception: {e}")
    finally:
        if created_photo_id:
            try:
                requests.delete(f"{BASE_URL}/admin/photographs/{created_photo_id}", headers=headers)
            except:
                pass
    
    # Test 5: Videos CRUD
    created_video_id = None
    try:
        # Create video
        new_video = {
            "title": "Test Video",
            "platform": "YOUTUBE",
            "embed": "https://www.youtube.com/embed/test123"
        }
        response = requests.post(f"{BASE_URL}/admin/videos", json=new_video, headers=headers)
        if response.status_code == 200:
            data = response.json()
            if "id" in data and data["title"] == "Test Video" and "code" in data:
                created_video_id = data["id"]
                results.add_result("POST /admin/videos", True, f"Video created with ID: {created_video_id}, code: {data['code']}")
                
                # Update video
                update_data = {
                    "title": "Updated Test Video",
                    "platform": "INSTAGRAM",
                    "embed": "https://www.instagram.com/reel/test/embed",
                    "duration": "01:30"
                }
                response = requests.put(f"{BASE_URL}/admin/videos/{created_video_id}", json=update_data, headers=headers)
                if response.status_code == 200:
                    results.add_result("PUT /admin/videos/{id}", True, "Video updated successfully")
                else:
                    results.add_result("PUT /admin/videos/{id}", False, f"Status {response.status_code}: {response.text}")
                
                # Delete video
                response = requests.delete(f"{BASE_URL}/admin/videos/{created_video_id}", headers=headers)
                if response.status_code == 200:
                    results.add_result("DELETE /admin/videos/{id}", True, "Video deleted successfully")
                    created_video_id = None
                else:
                    results.add_result("DELETE /admin/videos/{id}", False, f"Status {response.status_code}: {response.text}")
            else:
                results.add_result("POST /admin/videos", False, f"Invalid response: {data}")
        else:
            results.add_result("POST /admin/videos", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("Videos CRUD", False, f"Exception: {e}")
    finally:
        if created_video_id:
            try:
                requests.delete(f"{BASE_URL}/admin/videos/{created_video_id}", headers=headers)
            except:
                pass
    
    # Test 6: Graphics CRUD
    created_graphic_id = None
    try:
        # Create graphic
        new_graphic = {
            "title": "Test Graphic",
            "src": "https://example.com/test-graphic.jpg"
        }
        response = requests.post(f"{BASE_URL}/admin/graphics", json=new_graphic, headers=headers)
        if response.status_code == 200:
            data = response.json()
            if "id" in data and data["title"] == "Test Graphic" and "code" in data:
                created_graphic_id = data["id"]
                results.add_result("POST /admin/graphics", True, f"Graphic created with ID: {created_graphic_id}, code: {data['code']}")
                
                # Update graphic
                update_data = {
                    "title": "Updated Test Graphic",
                    "src": "https://example.com/updated-graphic.jpg",
                    "client": "Test Client",
                    "date": "2025.01",
                    "software": "Adobe Illustrator",
                    "theme": "Test Theme",
                    "description": "Test description"
                }
                response = requests.put(f"{BASE_URL}/admin/graphics/{created_graphic_id}", json=update_data, headers=headers)
                if response.status_code == 200:
                    results.add_result("PUT /admin/graphics/{id}", True, "Graphic updated successfully")
                else:
                    results.add_result("PUT /admin/graphics/{id}", False, f"Status {response.status_code}: {response.text}")
                
                # Delete graphic
                response = requests.delete(f"{BASE_URL}/admin/graphics/{created_graphic_id}", headers=headers)
                if response.status_code == 200:
                    results.add_result("DELETE /admin/graphics/{id}", True, "Graphic deleted successfully")
                    created_graphic_id = None
                else:
                    results.add_result("DELETE /admin/graphics/{id}", False, f"Status {response.status_code}: {response.text}")
            else:
                results.add_result("POST /admin/graphics", False, f"Invalid response: {data}")
        else:
            results.add_result("POST /admin/graphics", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("Graphics CRUD", False, f"Exception: {e}")
    finally:
        if created_graphic_id:
            try:
                requests.delete(f"{BASE_URL}/admin/graphics/{created_graphic_id}", headers=headers)
            except:
                pass
    
    return results

def test_password_change(token):
    """Test password change functionality"""
    results = TestResults()
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test 1: Change password with correct current password
    try:
        new_password = "NewPassword123!"
        response = requests.post(f"{BASE_URL}/admin/change-password", json={
            "currentPassword": ADMIN_PASSWORD,
            "newPassword": new_password
        }, headers=headers)
        
        if response.status_code == 200:
            results.add_result("POST /admin/change-password - Valid", True, "Password changed successfully")
            
            # Test login with new password
            response = requests.post(f"{BASE_URL}/admin/login", json={
                "email": ADMIN_EMAIL,
                "password": new_password
            })
            if response.status_code == 200:
                results.add_result("Login with new password", True, "Can login with new password")
                new_token = response.json()["token"]
                
                # Change back to original password
                response = requests.post(f"{BASE_URL}/admin/change-password", json={
                    "currentPassword": new_password,
                    "newPassword": ADMIN_PASSWORD
                }, headers={"Authorization": f"Bearer {new_token}"})
                
                if response.status_code == 200:
                    results.add_result("Restore original password", True, "Password restored successfully")
                else:
                    results.add_result("Restore original password", False, f"Could not restore password: {response.status_code}")
            else:
                results.add_result("Login with new password", False, f"Cannot login with new password: {response.status_code}")
        else:
            results.add_result("POST /admin/change-password - Valid", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("Password change test", False, f"Exception: {e}")
    
    # Test 2: Change password with wrong current password
    try:
        response = requests.post(f"{BASE_URL}/admin/change-password", json={
            "currentPassword": "wrongpassword",
            "newPassword": "NewPassword123!"
        }, headers=headers)
        
        if response.status_code == 400:
            results.add_result("POST /admin/change-password - Wrong current", True, "Correctly rejected wrong current password")
        else:
            results.add_result("POST /admin/change-password - Wrong current", False, f"Expected 400, got {response.status_code}")
    except Exception as e:
        results.add_result("POST /admin/change-password - Wrong current", False, f"Exception: {e}")
    
    return results

def test_uploads(token):
    """Test upload functionality"""
    results = TestResults()
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test 1: Upload without auth
    try:
        # Create a small test image (1x1 PNG)
        png_data = b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\tpHYs\x00\x00\x0b\x13\x00\x00\x0b\x13\x01\x00\x9a\x9c\x18\x00\x00\x00\x12IDATx\x9cc```bPPP\x00\x02\xac\x01\x00\x00\x05\x00\x01\r\n\x87\xdc\x00\x00\x00\x00IEND\xaeB`\x82'
        
        files = {'file': ('test.png', io.BytesIO(png_data), 'image/png')}
        response = requests.post(f"{BASE_URL}/admin/upload", files=files)
        
        if response.status_code == 401:
            results.add_result("POST /admin/upload - No auth", True, "Correctly rejected upload without auth")
        else:
            results.add_result("POST /admin/upload - No auth", False, f"Expected 401, got {response.status_code}")
    except Exception as e:
        results.add_result("POST /admin/upload - No auth", False, f"Exception: {e}")
    
    # Test 2: Valid upload
    uploaded_filename = None
    try:
        files = {'file': ('test.png', io.BytesIO(png_data), 'image/png')}
        response = requests.post(f"{BASE_URL}/admin/upload", files=files, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            if "url" in data and "filename" in data and data["url"].startswith("/api/uploads/"):
                uploaded_filename = data["filename"]
                results.add_result("POST /admin/upload - Valid PNG", True, f"Upload successful: {data['url']}")
                
                # Test accessing the uploaded file
                file_url = f"{BASE_URL.replace('/api', '')}{data['url']}"
                response = requests.get(file_url)
                if response.status_code == 200:
                    results.add_result("GET uploaded file", True, "Can access uploaded file")
                else:
                    results.add_result("GET uploaded file", False, f"Cannot access uploaded file: {response.status_code}")
            else:
                results.add_result("POST /admin/upload - Valid PNG", False, f"Invalid response: {data}")
        else:
            results.add_result("POST /admin/upload - Valid PNG", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        results.add_result("POST /admin/upload - Valid PNG", False, f"Exception: {e}")
    
    # Test 3: Invalid file extension
    try:
        files = {'file': ('test.txt', io.BytesIO(b'test content'), 'text/plain')}
        response = requests.post(f"{BASE_URL}/admin/upload", files=files, headers=headers)
        
        if response.status_code == 400:
            results.add_result("POST /admin/upload - Invalid extension", True, "Correctly rejected .txt file")
        else:
            results.add_result("POST /admin/upload - Invalid extension", False, f"Expected 400, got {response.status_code}")
    except Exception as e:
        results.add_result("POST /admin/upload - Invalid extension", False, f"Exception: {e}")
    
    # Cleanup uploaded file
    if uploaded_filename:
        try:
            requests.delete(f"{BASE_URL}/admin/uploads/{uploaded_filename}", headers=headers)
        except:
            pass
    
    return results

def test_validation():
    """Test validation scenarios"""
    results = TestResults()
    
    # Test 1: Create photograph without required fields
    try:
        # First login to get token
        response = requests.post(f"{BASE_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        token = response.json()["token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Try to create photo without required fields
        response = requests.post(f"{BASE_URL}/admin/photographs", json={
            "title": ""  # Empty title should fail
        }, headers=headers)
        
        if response.status_code == 422:
            results.add_result("Validation - Empty photo title", True, "Correctly rejected empty title")
        else:
            results.add_result("Validation - Empty photo title", False, f"Expected 422, got {response.status_code}")
    except Exception as e:
        results.add_result("Validation - Empty photo title", False, f"Exception: {e}")
    
    # Test 2: Create video with invalid platform
    try:
        response = requests.post(f"{BASE_URL}/admin/videos", json={
            "title": "Test Video",
            "platform": "INVALID",
            "embed": "https://example.com"
        }, headers=headers)
        
        if response.status_code == 422:
            results.add_result("Validation - Invalid video platform", True, "Correctly rejected invalid platform")
        else:
            results.add_result("Validation - Invalid video platform", False, f"Expected 422, got {response.status_code}")
    except Exception as e:
        results.add_result("Validation - Invalid video platform", False, f"Exception: {e}")
    
    # Test 3: Create service with too-long title
    try:
        long_title = "A" * 100  # Max is 60 chars
        response = requests.post(f"{BASE_URL}/admin/services", json={
            "code": "TEST",
            "title": long_title,
            "desc": "Test description"
        }, headers=headers)
        
        if response.status_code == 422:
            results.add_result("Validation - Service title too long", True, "Correctly rejected too-long title")
        else:
            results.add_result("Validation - Service title too long", False, f"Expected 422, got {response.status_code}")
    except Exception as e:
        results.add_result("Validation - Service title too long", False, f"Exception: {e}")
    
    return results

def test_auth_required():
    """Test that admin endpoints require authentication"""
    results = TestResults()
    
    endpoints_to_test = [
        ("PUT", "/admin/studio"),
        ("POST", "/admin/services"),
        ("PUT", "/admin/services/test"),
        ("DELETE", "/admin/services/test"),
        ("POST", "/admin/photo-categories"),
        ("PUT", "/admin/photo-categories/test"),
        ("DELETE", "/admin/photo-categories/test"),
        ("POST", "/admin/photographs"),
        ("PUT", "/admin/photographs/test"),
        ("DELETE", "/admin/photographs/test"),
        ("POST", "/admin/videos"),
        ("PUT", "/admin/videos/test"),
        ("DELETE", "/admin/videos/test"),
        ("POST", "/admin/graphics"),
        ("PUT", "/admin/graphics/test"),
        ("DELETE", "/admin/graphics/test"),
        ("POST", "/admin/upload"),
        ("POST", "/admin/change-password"),
    ]
    
    for method, endpoint in endpoints_to_test:
        try:
            if method == "GET":
                response = requests.get(f"{BASE_URL}{endpoint}")
            elif method == "POST":
                response = requests.post(f"{BASE_URL}{endpoint}", json={})
            elif method == "PUT":
                response = requests.put(f"{BASE_URL}{endpoint}", json={})
            elif method == "DELETE":
                response = requests.delete(f"{BASE_URL}{endpoint}")
            
            if response.status_code == 401:
                results.add_result(f"{method} {endpoint} - No auth", True, "Correctly requires auth")
            else:
                results.add_result(f"{method} {endpoint} - No auth", False, f"Expected 401, got {response.status_code}")
        except Exception as e:
            results.add_result(f"{method} {endpoint} - No auth", False, f"Exception: {e}")
    
    return results

def main():
    print("=== Studio SKYE Backend Admin Panel Testing ===")
    print(f"Base URL: {BASE_URL}")
    print(f"Admin Email: {ADMIN_EMAIL}")
    print()
    
    all_results = []
    
    # Test 1: Authentication
    print("1. Testing Authentication Endpoints...")
    auth_results, token = test_auth_endpoints()
    all_results.append(auth_results)
    
    if not token:
        print("❌ Cannot proceed without valid token")
        return False
    
    # Test 2: Public endpoints
    print("\n2. Testing Public Read Endpoints...")
    public_results = test_public_endpoints()
    all_results.append(public_results)
    
    # Test 3: Admin CRUD
    print("\n3. Testing Admin CRUD Endpoints...")
    crud_results = test_admin_crud(token)
    all_results.append(crud_results)
    
    # Test 4: Password change
    print("\n4. Testing Password Change...")
    password_results = test_password_change(token)
    all_results.append(password_results)
    
    # Test 5: Uploads
    print("\n5. Testing Upload Functionality...")
    upload_results = test_uploads(token)
    all_results.append(upload_results)
    
    # Test 6: Validation
    print("\n6. Testing Validation...")
    validation_results = test_validation()
    all_results.append(validation_results)
    
    # Test 7: Auth required
    print("\n7. Testing Auth Requirements...")
    auth_req_results = test_auth_required()
    all_results.append(auth_req_results)
    
    # Overall summary
    print("\n" + "="*50)
    total_passed = sum(r.passed for r in all_results)
    total_failed = sum(r.failed for r in all_results)
    total_tests = total_passed + total_failed
    
    print(f"OVERALL RESULTS:")
    print(f"Total Tests: {total_tests}")
    print(f"Passed: {total_passed}")
    print(f"Failed: {total_failed}")
    print(f"Success Rate: {(total_passed/total_tests*100):.1f}%")
    
    if total_failed > 0:
        print("\n❌ FAILED TESTS:")
        for result_set in all_results:
            for result in result_set.results:
                if not result["passed"]:
                    print(f"  - {result['test']}: {result['details']}")
    
    return total_failed == 0

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)