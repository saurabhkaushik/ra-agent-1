#!/usr/bin/env python3
"""
Test script to verify Job Description API functionality
"""
import requests
import json

# Test the Job Description API
def test_job_description_api():
    print("🧪 Testing Job Description API...")
    
    base_url = "http://localhost:8000"
    
    # Test data
    test_job = {
        "title": "Senior Software Engineer",
        "company": "Tech Corp",
        "description": "We are looking for a senior software engineer to join our team. You will work on cutting-edge projects using modern technologies.",
        "requirements": "5+ years of experience with Python, React, and cloud technologies",
        "location": "San Francisco, CA",
        "salary_range": "$120,000 - $180,000",
        "employment_type": "Full-time",
        "experience_level": "Senior",
        "skills_required": ["Python", "React", "AWS", "Docker"],
        "benefits": "Health insurance, 401k, flexible work hours"
    }
    
    try:
        # Test creating a job description
        print("📝 Testing job description creation...")
        response = requests.post(f"{base_url}/api/job-descriptions", json=test_job)
        
        if response.status_code == 200:
            job_data = response.json()
            print(f"✅ Job description created successfully!")
            print(f"   ID: {job_data['id']}")
            print(f"   Title: {job_data['title']}")
            print(f"   Company: {job_data['company']}")
            job_id = job_data['id']
        else:
            print(f"❌ Failed to create job description: {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        # Test listing job descriptions
        print("\n📋 Testing job description listing...")
        response = requests.get(f"{base_url}/api/job-descriptions")
        
        if response.status_code == 200:
            jobs_data = response.json()
            print(f"✅ Job descriptions listed successfully!")
            print(f"   Total: {jobs_data['total_count']}")
            print(f"   Jobs: {len(jobs_data['job_descriptions'])}")
        else:
            print(f"❌ Failed to list job descriptions: {response.status_code}")
            print(f"Response: {response.text}")
        
        # Test getting a specific job description
        print(f"\n🔍 Testing job description retrieval (ID: {job_id})...")
        response = requests.get(f"{base_url}/api/job-descriptions/{job_id}")
        
        if response.status_code == 200:
            job_data = response.json()
            print(f"✅ Job description retrieved successfully!")
            print(f"   Title: {job_data['title']}")
            print(f"   Company: {job_data['company']}")
        else:
            print(f"❌ Failed to retrieve job description: {response.status_code}")
            print(f"Response: {response.text}")
        
        # Test updating a job description
        print(f"\n✏️ Testing job description update (ID: {job_id})...")
        update_data = {
            "title": "Lead Software Engineer",
            "salary_range": "$150,000 - $200,000"
        }
        response = requests.put(f"{base_url}/api/job-descriptions/{job_id}", json=update_data)
        
        if response.status_code == 200:
            job_data = response.json()
            print(f"✅ Job description updated successfully!")
            print(f"   New Title: {job_data['title']}")
            print(f"   New Salary: {job_data['salary_range']}")
        else:
            print(f"❌ Failed to update job description: {response.status_code}")
            print(f"Response: {response.text}")
        
        # Test toggling active status
        print(f"\n🔄 Testing job description status toggle (ID: {job_id})...")
        response = requests.post(f"{base_url}/api/job-descriptions/{job_id}/toggle-active")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Job description status toggled successfully!")
            print(f"   Status: {'Active' if result['is_active'] else 'Inactive'}")
        else:
            print(f"❌ Failed to toggle job description status: {response.status_code}")
            print(f"Response: {response.text}")
        
        # Test deleting a job description
        print(f"\n🗑️ Testing job description deletion (ID: {job_id})...")
        response = requests.delete(f"{base_url}/api/job-descriptions/{job_id}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Job description deleted successfully!")
            print(f"   Message: {result['message']}")
        else:
            print(f"❌ Failed to delete job description: {response.status_code}")
            print(f"Response: {response.text}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error testing job description API: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Starting Job Description API Test...")
    print("=" * 50)
    
    success = test_job_description_api()
    
    if success:
        print("\n✅ All Job Description API tests completed!")
    else:
        print("\n❌ Some tests failed!")
    
    print("\n📝 Note: Make sure the backend server is running on http://localhost:8000")
