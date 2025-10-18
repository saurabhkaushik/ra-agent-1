#!/usr/bin/env python3
"""
OAuth Configuration Test Script
Run this to verify your OAuth setup is correct
"""

import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

print("=" * 60)
print("OAuth Configuration Test")
print("=" * 60)
print()

# Check Gemini API Key
gemini_key = os.getenv("GEMINI_API_KEY")
if gemini_key:
    print("✅ GEMINI_API_KEY is set")
    print(f"   Value: {gemini_key[:10]}...{gemini_key[-10:]}")
else:
    print("❌ GEMINI_API_KEY is NOT set")
print()

# Check Google OAuth
google_client_id = os.getenv("GOOGLE_CLIENT_ID")
google_client_secret = os.getenv("GOOGLE_CLIENT_SECRET")

if google_client_id and google_client_secret:
    print("✅ Google OAuth credentials are set")
    print(f"   Client ID: {google_client_id[:20]}...")
    print(f"   Client Secret: {google_client_secret[:10]}...")
else:
    print("❌ Google OAuth credentials are NOT set")
    if not google_client_id:
        print("   Missing: GOOGLE_CLIENT_ID")
    if not google_client_secret:
        print("   Missing: GOOGLE_CLIENT_SECRET")
print()

# Check LinkedIn OAuth
linkedin_client_id = os.getenv("LINKEDIN_CLIENT_ID")
linkedin_client_secret = os.getenv("LINKEDIN_CLIENT_SECRET")

if linkedin_client_id and linkedin_client_secret:
    print("✅ LinkedIn OAuth credentials are set")
    print(f"   Client ID: {linkedin_client_id[:20]}...")
    print(f"   Client Secret: {linkedin_client_secret[:10]}...")
else:
    print("⚠️  LinkedIn OAuth credentials are NOT set (optional)")
    if not linkedin_client_id:
        print("   Missing: LINKEDIN_CLIENT_ID")
    if not linkedin_client_secret:
        print("   Missing: LINKEDIN_CLIENT_SECRET")
print()

# Check JWT Secret
secret_key = os.getenv("SECRET_KEY")
if secret_key and secret_key != "your-secret-key-change-this-in-production":
    print("✅ SECRET_KEY is set")
    print(f"   Value: {secret_key[:10]}...{secret_key[-10:]}")
else:
    print("❌ SECRET_KEY is NOT set or using default")
    print("   Generate one with: openssl rand -hex 32")
print()

# Check Frontend URL
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
print(f"ℹ️  Frontend URL: {frontend_url}")
print()

# Summary
print("=" * 60)
print("Summary")
print("=" * 60)

all_good = True

if not gemini_key:
    print("❌ Missing GEMINI_API_KEY - Required for embeddings")
    all_good = False

if not (google_client_id and google_client_secret):
    print("❌ Missing Google OAuth credentials - Required for login")
    all_good = False

if not secret_key or secret_key == "your-secret-key-change-this-in-production":
    print("❌ Missing or default SECRET_KEY - Required for JWT tokens")
    all_good = False

if all_good:
    print("✅ All required configuration is set!")
    print()
    print("Next steps:")
    print("1. Make sure backend is running: python main.py")
    print("2. Make sure frontend is running: cd ../frontend && npm run dev")
    print("3. Visit http://localhost:5173 and try logging in")
else:
    print()
    print("⚠️  Configuration incomplete. Please:")
    print("1. Copy env_example.txt to .env")
    print("2. Add your OAuth credentials")
    print("3. Generate a SECRET_KEY")
    print("4. See QUICKSTART_AUTH.md for detailed instructions")

print("=" * 60)




