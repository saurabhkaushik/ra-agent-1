# Semantic Job-Candidate Matching Engine

An LLM-powered semantic matching system that aligns job descriptions and candidate profiles using embeddings and intelligent ranking.

## 🚀 Quick Deploy to Cloud

Deploy to Google Cloud Run in 10 minutes:

```bash
./deploy.sh
```

See [DEPLOY_QUICKSTART.md](./DEPLOY_QUICKSTART.md) for details.

## Overview

This application uses Google Gemini's embedding and language models to perform semantic matching between job descriptions and candidate profiles. It provides explainable, context-aware candidate ranking for recruiters.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  React + TypeScript + Tailwind + Shadcn UI + Zustand       │
└────────────────────┬────────────────────────────────────────┘
                     │ REST API
                     │
┌────────────────────▼────────────────────────────────────────┐
│                         Backend                              │
│                    FastAPI + Python                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Embeddings  │  │   Ranker     │  │  Explainer   │     │
│  │   (Gemini)   │  │  (Scoring)   │  │   (Gemini)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                           │                                  │
│                  ┌────────▼────────┐                        │
│                  │  Vector Store   │                        │
│                  │   (ChromaDB)    │                        │
│                  └─────────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

## Tech Stack

### Backend
- **Framework:** FastAPI
- **Vector Database:** ChromaDB
- **Embeddings:** Google Gemini (text-embedding-004)
- **LLM:** Google Gemini (gemini-2.0-flash-exp)
- **Language:** Python 3.9+

### Frontend
- **Framework:** React 18 + TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** Shadcn UI
- **State Management:** Zustand
- **HTTP Client:** Axios
- **Build Tool:** Vite

## Features

### Authentication & Security
- **OAuth 2.0 Login:** Sign in with Google or LinkedIn
- **JWT Token Management:** Secure session handling
- **Protected Routes:** Authentication-required pages
- **User Profile Display:** Show logged-in user information
- **Automatic Token Validation:** Token expiry and refresh handling

### Core Functionality

- **Semantic Matching:** Uses embeddings to find candidates based on meaning, not just keywords
- **Multi-Factor Ranking:** Combines semantic similarity (60%), keyword overlap (25%), and experience match (15%)
- **AI Explanations:** Generates natural language explanations for why candidates match
- **Real-time Search:** Fast vector similarity search with ChromaDB

### Candidate Upload Options

- **Manual Entry:** Traditional form-based candidate input
- **PDF Resume Upload:** Upload PDF resumes with automatic text extraction
- **Profile URL Scraping:** Scrape LinkedIn, GitHub, and other profile URLs
- **File Storage:** All uploaded files and scraped profiles saved as PDFs
- **Semantic Indexing:** All upload methods create searchable embeddings
- **Modern UI:** Clean, responsive interface with Tailwind and Shadcn UI
- **Mock Data:** Pre-loaded with 30 diverse candidate profiles for testing

## Setup Instructions

### Prerequisites

- Python 3.9 or higher
- Node.js 20.13 or higher
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))
- Google OAuth credentials (for login) - See [OAUTH_SETUP.md](./OAUTH_SETUP.md)
- LinkedIn OAuth credentials (for login) - See [OAUTH_SETUP.md](./OAUTH_SETUP.md)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file (copy from `env_example.txt`):
```bash
cp env_example.txt .env
```

5. Edit `.env` and add your API keys and OAuth credentials:
```bash
# Google Gemini API Key
GEMINI_API_KEY=your_actual_api_key_here

# ChromaDB Configuration
CHROMA_PERSIST_DIR=./chroma_db
ANONYMIZED_TELEMETRY=False
CHROMA_TELEMETRY=False

# Backend Configuration
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000

# OAuth Configuration (see OAUTH_SETUP.md for detailed instructions)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
LINKEDIN_CLIENT_ID=your_linkedin_client_id_here
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret_here

# JWT Configuration
SECRET_KEY=your_secret_key_here  # Generate with: openssl rand -hex 32
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

**Important:** See [OAUTH_SETUP.md](./OAUTH_SETUP.md) for detailed instructions on setting up Google and LinkedIn OAuth credentials.

6. Run the backend server:
```bash
python main.py
# Or using uvicorn directly:
# uvicorn main:app --reload
```

The backend will start on `http://localhost:8000`. On first run, it will automatically:
- Initialize ChromaDB
- Generate embeddings for 30 mock candidates
- Store them in the vector database

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will start on `http://localhost:5173` (or another port if 5173 is busy).

## Usage

1. **Start both servers** (backend and frontend)

2. **Open the application** in your browser at `http://localhost:5173`

3. **Sign in** with Google or LinkedIn OAuth

4. **Navigate to Job Matching** from the left sidebar

5. **Enter a job description** in the form (minimum 50 characters). Example:
   ```
   We are looking for a Senior Full Stack Developer with 5+ years of experience 
   in React, Node.js, and TypeScript. The ideal candidate should have experience 
   with cloud platforms (AWS/Azure), microservices architecture, and modern DevOps 
   practices. Strong problem-solving skills and ability to work in an agile 
   environment are essential.
   ```

4. **Click "Find Matches"** to see ranked candidates

5. **Click "Explain"** on any candidate to see an AI-generated explanation of why they match

## API Endpoints

### `POST /api/match`
Find matching candidates for a job description.

**Request:**
```json
{
  "job_text": "Job description here..."
}
```

**Response:**
```json
{
  "matches": [
    {
      "id": "cand_001",
      "name": "John Doe",
      "skills": ["Python", "React", "AWS"],
      "experience": "5 years",
      "education": "BS in Computer Science",
      "relevance_score": 0.87
    }
  ],
  "processing_time": 1.23
}
```

### `GET /api/explain/{candidate_id}`
Get explanation for a candidate match.

**Response:**
```json
{
  "candidate_id": "cand_001",
  "explanation": "John Doe is a strong match with 5 years of experience..."
}
```

### `GET /health`
Check backend health and status.

**Response:**
```json
{
  "status": "healthy",
  "candidate_count": 30,
  "message": "Semantic matching engine is running"
}
```

## Project Structure

```
ra-agent-1/
├── backend/
│   ├── main.py              # FastAPI application and routes
│   ├── embeddings.py        # Gemini embedding generation
│   ├── vector_store.py      # ChromaDB integration
│   ├── ranker.py            # Multi-factor relevance scoring
│   ├── explainer.py         # LLM explanation generation
│   ├── models.py            # Pydantic schemas
│   ├── mock_data.py         # Mock candidate data
│   ├── requirements.txt     # Python dependencies
│   └── env_example.txt      # Environment variables template
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── ui/          # Shadcn UI components
│   │   │   ├── JobInputForm.tsx
│   │   │   ├── MatchResultsTable.tsx
│   │   │   └── CandidateCard.tsx
│   │   ├── pages/
│   │   │   └── SemanticMatcher.tsx
│   │   ├── services/
│   │   │   └── api.ts       # API client
│   │   ├── store/
│   │   │   └── matchStore.ts # Zustand store
│   │   ├── lib/
│   │   │   └── utils.ts     # Utility functions
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
└── README.md
```

## How It Works

### 1. Embedding Generation
When a job description is submitted:
- The text is sent to Google Gemini's `text-embedding-004` model
- A 768-dimensional vector embedding is generated
- This embedding captures the semantic meaning of the job

### 2. Vector Similarity Search
- The job embedding is compared against all candidate embeddings in ChromaDB
- ChromaDB uses L2 distance to find the most similar candidates
- Top 20 candidates are retrieved based on similarity

### 3. Multi-Factor Ranking
Each candidate receives a relevance score based on:
- **Semantic Similarity (60%):** Vector similarity from embeddings
- **Keyword Overlap (25%):** How many candidate skills appear in the job description
- **Experience Match (15%):** How well the candidate's experience level matches requirements

### 4. Explanation Generation
When "Explain" is clicked:
- Candidate profile is sent to Gemini's `gemini-2.0-flash-exp` model
- LLM generates a natural language explanation
- Explanation is cached for reuse

## Customization

### Adding Real Candidate Data

Replace the mock data in `backend/mock_data.py` with your own candidate profiles, or create an endpoint to add candidates dynamically:

```python
from vector_store import store_candidate_embeddings
from embeddings import generate_embedding

candidate = {
    "id": "unique_id",
    "name": "Jane Smith",
    "skills": ["Python", "Django"],
    "experience": "3 years",
    "education": "BS in CS",
    "projects": ["Built API service"]
}

candidate_text = f"Name: {candidate['name']}..."
embedding = generate_embedding(candidate_text)
store_candidate_embeddings(candidate['id'], embedding, candidate)
```

### Adjusting Ranking Weights

Modify the weights in `backend/ranker.py`:

```python
SEMANTIC_WEIGHT = 0.60  # Adjust these values
KEYWORD_WEIGHT = 0.25
EXPERIENCE_WEIGHT = 0.15
```

### Changing UI Theme

Edit `frontend/src/index.css` to customize the color scheme using CSS variables.

## Performance

- **Embedding Generation:** ~200-500ms per job description
- **Vector Search:** ~50-100ms for 30 candidates
- **Ranking:** ~10-20ms
- **Total Matching Time:** < 1 second
- **Explanation Generation:** ~1-2 seconds (cached after first request)

## Troubleshooting

### Backend won't start
- Check that your Gemini API key is valid in `.env`
- Ensure Python 3.9+ is installed
- Try deleting `chroma_db` folder and restarting

### Frontend can't connect to backend
- Verify backend is running on `http://localhost:8000`
- Check CORS settings in `backend/main.py`
- Ensure no firewall is blocking the connection

### No matches found
- Ensure job description is at least 50 characters
- Check backend logs for errors
- Verify ChromaDB has candidates: `GET http://localhost:8000/health`

## Documentation

### 🚀 Deployment
- [**Deploy Quickstart**](./DEPLOY_QUICKSTART.md) - ⚡ Deploy to Google Cloud Run in 10 minutes
- [**Deployment Guide**](./DEPLOYMENT_GUIDE.md) - Complete deployment documentation
- [**Production Setup**](./PRODUCTION_SETUP.md) - Production configuration and best practices
- [**Deployment Summary**](./DEPLOYMENT_SUMMARY.md) - Overview of all deployment files

### 🛠️ Development
- [**Project Summary**](./PROJECT_SUMMARY.md) - Detailed project overview
- [**Implementation Plan**](./IMPLEMENTATION_PLAN.md) - Development plan and milestones
- [**Troubleshooting Guide**](./TROUBLESHOOTING.md) - Common issues and fixes
- [**Quickstart Guide**](./QUICKSTART.md) - Quick local setup instructions

### ✨ Features
- [**OAuth Setup Guide**](./OAUTH_SETUP.md) - Detailed OAuth configuration for Google and LinkedIn
- [**Frontend Features**](./FRONTEND_FEATURES.md) - Dashboard and UI documentation
- [**Authentication Feature**](./AUTHENTICATION_FEATURE.md) - Authentication system documentation
- [**Resume Upload Feature**](./RESUME_UPLOAD_FEATURE.md) - PDF upload and URL scraping documentation
- [**AI Parsing Feature**](./AI_PARSING_FEATURE.md) - AI-powered data extraction documentation

## License

MIT License - feel free to use this project for your own purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

