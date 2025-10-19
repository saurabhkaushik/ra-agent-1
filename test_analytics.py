#!/usr/bin/env python3
"""
Test script to verify analytics and activity logging
"""
import requests
import json
import time

# Test the analytics endpoint
def test_analytics():
    print("🧪 Testing Analytics Dashboard...")
    
    try:
        # Test the stats endpoint
        response = requests.get("http://localhost:8000/api/stats")
        
        if response.status_code == 200:
            stats = response.json()
            print("✅ Analytics endpoint working!")
            print(f"📊 Total candidates: {stats.get('candidate_analytics', {}).get('total_candidates', 0)}")
            print(f"👥 Total users: {stats.get('user_analytics', {}).get('total_users', 0)}")
            print(f"📈 Total activities: {stats.get('activity_analytics', {}).get('total_activities', 0)}")
            print(f"🔄 Recent activities (7d): {stats.get('activity_analytics', {}).get('recent_activities_7d', 0)}")
            print(f"💬 Activity by type: {stats.get('activity_analytics', {}).get('activity_by_type', {})}")
            return True
        else:
            print(f"❌ Analytics endpoint failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing analytics: {e}")
        return False

# Test job matching to generate activity
def test_job_matching():
    print("\n🧪 Testing Job Matching (should generate activity)...")
    
    try:
        job_data = {
            "job_text": "Looking for a Python developer with React experience for a full-stack position. Must have 3+ years experience with Django, PostgreSQL, and modern JavaScript frameworks."
        }
        
        response = requests.post("http://localhost:8000/api/match", json=job_data)
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Job matching successful!")
            print(f"📊 Found {len(result.get('matches', []))} matches")
            print(f"⏱️ Processing time: {result.get('processing_time', 0):.2f}s")
            return True
        else:
            print(f"❌ Job matching failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing job matching: {e}")
        return False

# Test chat to generate activity
def test_chat():
    print("\n🧪 Testing Chat (should generate activity)...")
    
    try:
        chat_data = {
            "query": "Find candidates with Python and React experience",
            "chat_history": [],
            "top_k": 5
        }
        
        response = requests.post("http://localhost:8000/api/chat", json=chat_data)
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Chat successful!")
            print(f"💬 Response length: {len(result.get('response', ''))}")
            print(f"👥 Relevant candidates: {len(result.get('relevant_candidates', []))}")
            return True
        else:
            print(f"❌ Chat failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing chat: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Starting Analytics Test...")
    print("=" * 50)
    
    # Test initial analytics
    test_analytics()
    
    # Test job matching
    test_job_matching()
    
    # Test chat
    test_chat()
    
    # Wait a moment for activities to be logged
    print("\n⏳ Waiting for activities to be logged...")
    time.sleep(2)
    
    # Test analytics again to see if numbers increased
    print("\n🧪 Testing Analytics After Activities...")
    test_analytics()
    
    print("\n✅ Test completed!")
