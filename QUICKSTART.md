# Quick Start Guide

Get the Semantic Job-Candidate Matching Engine running in 5 minutes!

## Prerequisites

- Python 3.9+
- Node.js 20.13+
- Google Gemini API key ([Get one free here](https://makersuite.google.com/app/apikey))

## Step 1: Backend Setup (2 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp env_example.txt .env

# Edit .env and add your API key
# GEMINI_API_KEY=your_actual_api_key_here
nano .env  # or use any text editor

# Start backend
python main.py
```

The backend will start on `http://localhost:8000` and automatically:
- Initialize ChromaDB
- Generate embeddings for 30 mock candidates
- Be ready to accept requests

## Step 2: Frontend Setup (1 minute)

Open a new terminal:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start frontend
npm run dev
```

The frontend will start on `http://localhost:5173`

## Step 3: Use the Application

1. Open `http://localhost:5173` in your browser
2. Paste a job description (minimum 50 characters)
3. Click "Find Matches"
4. Click "Explain" on any candidate to see why they match

## Example Job Description

```
We are looking for a Senior Full Stack Developer with 5+ years of experience 
in React, Node.js, and TypeScript. The ideal candidate should have experience 
with cloud platforms (AWS/Azure), microservices architecture, and modern DevOps 
practices. Strong problem-solving skills and ability to work in an agile 
environment are essential. Experience with Docker, Kubernetes, and CI/CD 
pipelines is a plus.
```

## Troubleshooting

**Backend won't start:**
- Check your Gemini API key in `.env`
- Make sure port 8000 is not in use

**Frontend can't connect:**
- Verify backend is running on port 8000
- Check browser console for errors

**No matches found:**
- Ensure job description is at least 50 characters
- Check backend terminal for errors

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Customize ranking weights in `backend/ranker.py`
- Add your own candidate data in `backend/mock_data.py`
- Modify the UI theme in `frontend/src/index.css`

Enjoy! 🚀




