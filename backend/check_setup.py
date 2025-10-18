#!/usr/bin/env python3
"""
Setup verification script for Semantic Job-Candidate Matching Engine
Run this to check if your backend is configured correctly.
"""

import os
import sys
from pathlib import Path

def check_python_version():
    """Check if Python version is 3.9 or higher"""
    version = sys.version_info
    if version.major >= 3 and version.minor >= 9:
        print("✓ Python version:", f"{version.major}.{version.minor}.{version.micro}")
        return True
    else:
        print("✗ Python version too old. Need 3.9+, have:", f"{version.major}.{version.minor}.{version.micro}")
        return False

def check_env_file():
    """Check if .env file exists and has required variables"""
    env_path = Path(".env")
    if not env_path.exists():
        print("✗ .env file not found")
        print("  → Create .env from env_example.txt and add your GEMINI_API_KEY")
        return False
    
    print("✓ .env file exists")
    
    # Check if API key is set
    from dotenv import load_dotenv
    load_dotenv()
    
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_gemini_api_key_here":
        print("✗ GEMINI_API_KEY not set in .env")
        print("  → Get your API key from https://makersuite.google.com/app/apikey")
        return False
    
    print("✓ GEMINI_API_KEY is set")
    return True

def check_dependencies():
    """Check if required packages are installed"""
    required_packages = [
        "fastapi",
        "uvicorn",
        "chromadb",
        "google.generativeai",
        "pydantic",
        "python-dotenv"
    ]
    
    missing = []
    for package in required_packages:
        try:
            if package == "google.generativeai":
                __import__("google.generativeai")
            else:
                __import__(package)
            print(f"✓ {package} installed")
        except ImportError:
            print(f"✗ {package} not installed")
            missing.append(package)
    
    if missing:
        print("\n→ Install missing packages with: pip install -r requirements.txt")
        return False
    
    return True

def check_gemini_connection():
    """Test connection to Gemini API"""
    try:
        import google.generativeai as genai
        from dotenv import load_dotenv
        
        load_dotenv()
        api_key = os.getenv("GEMINI_API_KEY")
        
        if not api_key or api_key == "your_gemini_api_key_here":
            print("✗ Cannot test Gemini connection - API key not configured")
            return False
        
        genai.configure(api_key=api_key)
        
        # Try to generate a simple embedding
        result = genai.embed_content(
            model="models/text-embedding-004",
            content="test",
            task_type="retrieval_document"
        )
        
        if result and 'embedding' in result:
            print("✓ Gemini API connection successful")
            return True
        else:
            print("✗ Gemini API returned unexpected response")
            return False
            
    except Exception as e:
        print(f"✗ Gemini API connection failed: {str(e)}")
        return False

def main():
    print("=" * 60)
    print("- Setup Check")
    print("=" * 60)
    print()
    
    checks = [
        ("Python Version", check_python_version),
        ("Environment File", check_env_file),
        ("Dependencies", check_dependencies),
        ("Gemini API", check_gemini_connection),
    ]
    
    results = []
    for name, check_func in checks:
        print(f"\nChecking {name}...")
        print("-" * 40)
        results.append(check_func())
        print()
    
    print("=" * 60)
    if all(results):
        print("✓ All checks passed! You're ready to run the backend.")
        print("\nStart the server with: python main.py")
        return 0
    else:
        print("✗ Some checks failed. Please fix the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())




