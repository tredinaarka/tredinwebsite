#!/usr/bin/env python3
"""
Backend API Test Suite for TRED.in B2B Manufacturing Website
Tests all API endpoints defined in app/api/[[...path]]/route.js
"""

import requests
import json
import sys
from datetime import datetime

# Base URL from environment
BASE_URL = "https://50e58fb7-587f-487e-89d5-7c1f19c40ead.preview.emergentagent.com/api"
ADMIN_PASSWORD = "tred-admin-2025"

# Test results tracking
test_results = {
    "passed": 0,
    "failed": 0,
    "errors": []
}

def log_test(name, passed, details=""):
    """Log test result"""
    status = "✅ PASS" if passed else "❌ FAIL"
    print(f"\n{status}: {name}")
    if details:
        print(f"   {details}")
    
    if passed:
        test_results["passed"] += 1
    else:
        test_results["failed"] += 1
        test_results["errors"].append(f"{name}: {details}")

def test_health_check():
    """Test GET /api - health check"""
    print("\n" + "="*80)
    print("TEST 1: Health Check (GET /api)")
    print("="*80)
    
    try:
        response = requests.get(BASE_URL, timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 200 and data.get("status") == "ok" and data.get("service") == "TRED.in API":
            log_test("Health Check", True, "API is responding correctly")
            return True
        else:
            log_test("Health Check", False, f"Unexpected response: {data}")
            return False
    except Exception as e:
        log_test("Health Check", False, f"Exception: {str(e)}")
        return False

def test_get_products():
    """Test GET /api/products - should return list of 6 products"""
    print("\n" + "="*80)
    print("TEST 2: Get All Products (GET /api/products)")
    print("="*80)
    
    try:
        response = requests.get(f"{BASE_URL}/products", timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Number of products: {len(data.get('products', []))}")
        
        if response.status_code == 200:
            products = data.get("products", [])
            if len(products) == 6:
                expected_slugs = [
                    'centrifugal-blowers', 'axial-flow-fans', 'electrical-motors',
                    'rotary-air-lock-valves', 'rotary-furnaces', 'custom-industrial-equipment'
                ]
                actual_slugs = [p.get('slug') for p in products]
                print(f"Product slugs: {actual_slugs}")
                
                if all(slug in actual_slugs for slug in expected_slugs):
                    log_test("Get All Products", True, "All 6 products returned with correct slugs")
                    return True
                else:
                    log_test("Get All Products", False, f"Missing expected slugs. Got: {actual_slugs}")
                    return False
            else:
                log_test("Get All Products", False, f"Expected 6 products, got {len(products)}")
                return False
        else:
            log_test("Get All Products", False, f"Status {response.status_code}: {data}")
            return False
    except Exception as e:
        log_test("Get All Products", False, f"Exception: {str(e)}")
        return False

def test_get_single_product():
    """Test GET /api/products/:slug - valid and invalid"""
    print("\n" + "="*80)
    print("TEST 3: Get Single Product (GET /api/products/centrifugal-blowers)")
    print("="*80)
    
    try:
        # Test valid slug
        response = requests.get(f"{BASE_URL}/products/centrifugal-blowers", timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Product name: {data.get('product', {}).get('name')}")
        
        if response.status_code == 200:
            product = data.get("product", {})
            if product.get("slug") == "centrifugal-blowers" and product.get("name") == "Centrifugal Blowers":
                # Check for required fields
                required_fields = ['slug', 'name', 'features', 'specs', 'applications']
                missing = [f for f in required_fields if f not in product]
                if not missing:
                    log_test("Get Single Product (Valid)", True, "Product returned with all required fields")
                else:
                    log_test("Get Single Product (Valid)", False, f"Missing fields: {missing}")
                    return False
            else:
                log_test("Get Single Product (Valid)", False, f"Unexpected product data: {product}")
                return False
        else:
            log_test("Get Single Product (Valid)", False, f"Status {response.status_code}: {data}")
            return False
        
        # Test invalid slug
        print("\n--- Testing invalid slug ---")
        response = requests.get(f"{BASE_URL}/products/invalid-product-slug", timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 404 and "error" in data:
            log_test("Get Single Product (Invalid)", True, "404 returned for invalid slug")
            return True
        else:
            log_test("Get Single Product (Invalid)", False, f"Expected 404, got {response.status_code}")
            return False
            
    except Exception as e:
        log_test("Get Single Product", False, f"Exception: {str(e)}")
        return False

def test_rfq_submission():
    """Test POST /api/rfq - successful and validation errors"""
    print("\n" + "="*80)
    print("TEST 4: RFQ Submission (POST /api/rfq)")
    print("="*80)
    
    try:
        # Test successful submission
        rfq_data = {
            "name": "Rajesh Kumar",
            "email": "rajesh.kumar@industrialcorp.in",
            "company": "Industrial Manufacturing Corp",
            "product": "Centrifugal Blowers",
            "message": "We need 5 units of high-pressure centrifugal blowers for our cement plant expansion project.",
            "phone": "+91-8100330040",
            "country": "India",
            "quantity": "5 units",
            "specifications": "Airflow: 50,000 m³/hr, Pressure: 1500 mmWC"
        }
        
        response = requests.post(f"{BASE_URL}/rfq", json=rfq_data, timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 200 and data.get("success") and data.get("id"):
            rfq_id = data.get("id")
            log_test("RFQ Submission (Valid)", True, f"RFQ submitted successfully with ID: {rfq_id}")
            # Store ID for later admin test
            global stored_rfq_id
            stored_rfq_id = rfq_id
        else:
            log_test("RFQ Submission (Valid)", False, f"Unexpected response: {data}")
            return False
        
        # Test missing required field
        print("\n--- Testing validation (missing 'email') ---")
        invalid_data = {
            "name": "Test User",
            "company": "Test Corp",
            "product": "Test Product",
            "message": "Test message"
            # missing email
        }
        
        response = requests.post(f"{BASE_URL}/rfq", json=invalid_data, timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 400 and "error" in data:
            log_test("RFQ Submission (Validation)", True, "400 error returned for missing required field")
            return True
        else:
            log_test("RFQ Submission (Validation)", False, f"Expected 400, got {response.status_code}")
            return False
            
    except Exception as e:
        log_test("RFQ Submission", False, f"Exception: {str(e)}")
        return False

def test_contact_submission():
    """Test POST /api/contact - successful and validation errors"""
    print("\n" + "="*80)
    print("TEST 5: Contact Submission (POST /api/contact)")
    print("="*80)
    
    try:
        # Test successful submission
        contact_data = {
            "name": "Priya Sharma",
            "email": "priya.sharma@techsolutions.com",
            "message": "I would like to discuss partnership opportunities for industrial equipment supply.",
            "phone": "+91-9123456789",
            "subject": "Partnership Inquiry"
        }
        
        response = requests.post(f"{BASE_URL}/contact", json=contact_data, timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 200 and data.get("success") and data.get("id"):
            contact_id = data.get("id")
            log_test("Contact Submission (Valid)", True, f"Contact submitted successfully with ID: {contact_id}")
            global stored_contact_id
            stored_contact_id = contact_id
        else:
            log_test("Contact Submission (Valid)", False, f"Unexpected response: {data}")
            return False
        
        # Test missing required field
        print("\n--- Testing validation (missing 'message') ---")
        invalid_data = {
            "name": "Test User",
            "email": "test@example.com"
            # missing message
        }
        
        response = requests.post(f"{BASE_URL}/contact", json=invalid_data, timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 400 and "error" in data:
            log_test("Contact Submission (Validation)", True, "400 error returned for missing required field")
            return True
        else:
            log_test("Contact Submission (Validation)", False, f"Expected 400, got {response.status_code}")
            return False
            
    except Exception as e:
        log_test("Contact Submission", False, f"Exception: {str(e)}")
        return False

def test_admin_login():
    """Test POST /api/admin/login - correct and incorrect password"""
    print("\n" + "="*80)
    print("TEST 6: Admin Login (POST /api/admin/login)")
    print("="*80)
    
    try:
        # Test correct password
        response = requests.post(f"{BASE_URL}/admin/login", json={"password": ADMIN_PASSWORD}, timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 200 and data.get("success") and data.get("token"):
            log_test("Admin Login (Valid)", True, "Login successful with correct password")
        else:
            log_test("Admin Login (Valid)", False, f"Unexpected response: {data}")
            return False
        
        # Test incorrect password
        print("\n--- Testing incorrect password ---")
        response = requests.post(f"{BASE_URL}/admin/login", json={"password": "wrong-password"}, timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 401 and "error" in data:
            log_test("Admin Login (Invalid)", True, "401 returned for incorrect password")
            return True
        else:
            log_test("Admin Login (Invalid)", False, f"Expected 401, got {response.status_code}")
            return False
            
    except Exception as e:
        log_test("Admin Login", False, f"Exception: {str(e)}")
        return False

def test_admin_enquiries():
    """Test GET /api/admin/enquiries - with and without auth"""
    print("\n" + "="*80)
    print("TEST 7: Admin Get Enquiries (GET /api/admin/enquiries)")
    print("="*80)
    
    try:
        # Test without auth header
        print("--- Testing without auth header ---")
        response = requests.get(f"{BASE_URL}/admin/enquiries", timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 401:
            log_test("Admin Enquiries (No Auth)", True, "401 returned without auth header")
        else:
            log_test("Admin Enquiries (No Auth)", False, f"Expected 401, got {response.status_code}")
            return False
        
        # Test with valid auth header
        print("\n--- Testing with valid auth header ---")
        headers = {"x-admin-password": ADMIN_PASSWORD}
        response = requests.get(f"{BASE_URL}/admin/enquiries", headers=headers, timeout=10)
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Number of RFQs: {len(data.get('rfqs', []))}")
        print(f"Number of Contacts: {len(data.get('contacts', []))}")
        
        if response.status_code == 200 and "rfqs" in data and "contacts" in data:
            rfqs = data.get("rfqs", [])
            contacts = data.get("contacts", [])
            
            # Verify our submitted data appears
            rfq_found = any(rfq.get("id") == stored_rfq_id for rfq in rfqs) if 'stored_rfq_id' in globals() else False
            contact_found = any(c.get("id") == stored_contact_id for c in contacts) if 'stored_contact_id' in globals() else False
            
            if rfq_found and contact_found:
                log_test("Admin Enquiries (Valid Auth)", True, "Enquiries retrieved and previously submitted data found")
            elif rfqs or contacts:
                log_test("Admin Enquiries (Valid Auth)", True, f"Enquiries retrieved ({len(rfqs)} RFQs, {len(contacts)} contacts)")
            else:
                log_test("Admin Enquiries (Valid Auth)", True, "Enquiries endpoint working (empty lists)")
            return True
        else:
            log_test("Admin Enquiries (Valid Auth)", False, f"Unexpected response: {data}")
            return False
            
    except Exception as e:
        log_test("Admin Enquiries", False, f"Exception: {str(e)}")
        return False

def test_admin_update_status():
    """Test PATCH /api/admin/enquiries/rfq/:id - update status"""
    print("\n" + "="*80)
    print("TEST 8: Admin Update RFQ Status (PATCH /api/admin/enquiries/rfq/:id)")
    print("="*80)
    
    try:
        if 'stored_rfq_id' not in globals():
            log_test("Admin Update Status", False, "No RFQ ID available from previous test")
            return False
        
        headers = {"x-admin-password": ADMIN_PASSWORD}
        update_data = {"status": "reviewed"}
        
        response = requests.patch(
            f"{BASE_URL}/admin/enquiries/rfq/{stored_rfq_id}",
            headers=headers,
            json=update_data,
            timeout=10
        )
        data = response.json()
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 200 and data.get("success"):
            # Verify the update by fetching enquiries again
            print("\n--- Verifying status update ---")
            response = requests.get(f"{BASE_URL}/admin/enquiries", headers=headers, timeout=10)
            data = response.json()
            
            rfqs = data.get("rfqs", [])
            updated_rfq = next((rfq for rfq in rfqs if rfq.get("id") == stored_rfq_id), None)
            
            if updated_rfq and updated_rfq.get("status") == "reviewed":
                log_test("Admin Update Status", True, "RFQ status updated successfully to 'reviewed'")
                return True
            else:
                log_test("Admin Update Status", False, "Status update succeeded but verification failed")
                return False
        else:
            log_test("Admin Update Status", False, f"Unexpected response: {data}")
            return False
            
    except Exception as e:
        log_test("Admin Update Status", False, f"Exception: {str(e)}")
        return False

def print_summary():
    """Print test summary"""
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    print(f"Total Tests: {test_results['passed'] + test_results['failed']}")
    print(f"✅ Passed: {test_results['passed']}")
    print(f"❌ Failed: {test_results['failed']}")
    
    if test_results['errors']:
        print("\nFailed Tests:")
        for error in test_results['errors']:
            print(f"  - {error}")
    
    print("\n" + "="*80)
    
    return test_results['failed'] == 0

if __name__ == "__main__":
    print("="*80)
    print("TRED.in Backend API Test Suite")
    print(f"Base URL: {BASE_URL}")
    print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*80)
    
    # Run all tests in sequence
    test_health_check()
    test_get_products()
    test_get_single_product()
    test_rfq_submission()
    test_contact_submission()
    test_admin_login()
    test_admin_enquiries()
    test_admin_update_status()
    
    # Print summary and exit
    all_passed = print_summary()
    sys.exit(0 if all_passed else 1)
