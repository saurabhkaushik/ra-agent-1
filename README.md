# RA Agent - AI-Powered Recruitment Platform

An intelligent recruitment platform that revolutionizes candidate-job matching through semantic understanding, AI-powered screening, assessment, and interactive chat capabilities. Built with modern web technologies and powered by Google Gemini AI.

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

## ✨ Key Features

### 🔐 Secure Authentication & User Management
- **OAuth 2.0 Integration:** Sign in with Google or LinkedIn
- **JWT Token Management:** Secure session handling with automatic validation
- **Role-Based Access Control:** Recruiter, Manager, and Admin roles
- **Activity Logging:** Comprehensive audit trail of all user actions
- **Admin Dashboard:** User management and system monitoring

### 🎯 Intelligent Job-Candidate Matching
- **Semantic Understanding:** AI embeddings find candidates based on meaning, not just keywords
- **Multi-Factor Ranking:** Combines semantic similarity (60%), keyword overlap (25%), and experience match (15%)
- **AI Explanations:** Natural language explanations for why candidates match
- **Real-time Search:** Fast vector similarity search with ChromaDB

### 📄 Advanced Candidate Management
- **Multiple Upload Methods:**
  - Manual profile entry
  - PDF resume upload with AI text extraction
  - LinkedIn/GitHub profile URL scraping
  - Automatic file storage and semantic indexing
- **Vector Database Storage:** All candidates stored as searchable embeddings
- **Mock Data Included:** 30 diverse candidate profiles for immediate testing

### 🤖 AI-Powered Screening & Assessment
- **Candidate Screening:** Generate 10 tailored screening questions based on job requirements
- **Voice-Enabled Assessment:** Record answers using browser speech-to-text API
- **AI Evaluation:** Automated scoring and feedback for candidate responses
- **Comprehensive Reports:** Detailed assessment reports with scores and recommendations

### 💬 Interactive Chat with Profiles
- **RAG-Powered Chat:** Ask questions about candidates using natural language
- **Context-Aware Responses:** AI responses based on relevant candidate information
- **Vector Search Integration:** Automatically finds relevant candidates for each query

### 🎨 Modern User Experience
- **Dark Theme:** Cursor-inspired dark theme for comfortable viewing
- **Responsive Design:** Works seamlessly on desktop and mobile devices
- **Real-time Dashboard:** Live statistics and system health monitoring
- **Intuitive Navigation:** Clean, organized interface with role-based menus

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

## 🚀 Quick Start

### 1. **Deploy to Cloud (Recommended)**
```bash
./deploy.sh
```
See [DEPLOY_QUICKSTART.md](./DEPLOY_QUICKSTART.md) for detailed cloud deployment instructions.

### 2. **Local Development Setup**

**Backend Setup:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp env.example.txt .env
# Edit .env with your API keys and OAuth credentials
python main.py
```

**Frontend Setup:**
```bash
cd frontend
npm install
npm run dev
```

### 3. **Access the Application**
- Open `http://localhost:5173` in your browser
- Sign in with Google or LinkedIn OAuth
- Start exploring the features!

## 📖 User Guide

### For Recruiters
1. **Job Matching**: Enter job descriptions and find AI-ranked candidates
2. **Candidate Screening**: Generate tailored screening questions
3. **Candidate Assessment**: Conduct voice-enabled assessments with AI evaluation
4. **Chat with Profiles**: Ask questions about candidates using natural language

### For Administrators
1. **Admin Dashboard**: Manage users and monitor system activity
2. **User Management**: Create, edit, and manage user accounts
3. **Activity Monitoring**: Review system usage and user actions
4. **System Health**: Monitor performance and troubleshoot issues

### Example Workflow
1. **Login** → Navigate to "Job Matching"
2. **Enter Job Description** → Minimum 50 characters
3. **Find Matches** → AI ranks candidates by relevance
4. **Review Results** → See ranked list with scores
5. **Get Explanations** → Click "Explain" for AI-generated insights
6. **Screen Candidates** → Generate screening questions
7. **Assess Candidates** → Conduct voice-enabled assessments
8. **Chat with Profiles** → Ask questions about candidates

## 🔌 API Endpoints

### Core Matching & AI Features
- `POST /api/match` - Find matching candidates for job descriptions
- `GET /api/explain/{id}` - Get AI explanations for candidate matches
- `POST /api/screening-questions` - Generate tailored screening questions
- `POST /api/evaluate-assessment` - Evaluate candidate assessment responses
- `POST /api/chat` - Chat with candidate profiles using RAG
- `GET /api/stats` - Get dashboard statistics

### Authentication & User Management
- `POST /auth/register` - User registration
- `POST /auth/login` - User login (email/password)
- `GET /auth/me` - Get current user information
- `POST /auth/logout` - User logout
- `GET /auth/callback/google` - Google OAuth callback
- `GET /auth/callback/linkedin` - LinkedIn OAuth callback

### Admin & System Management
- `GET /admin/stats` - Admin dashboard statistics
- `GET /admin/users` - List all users (admin only)
- `POST /admin/users` - Create new user (admin only)
- `PUT /admin/users/{id}` - Update user (admin only)
- `DELETE /admin/users/{id}` - Delete user (admin only)
- `GET /admin/activity` - Get activity logs (admin only)

### System Health
- `GET /health` - Check backend health and status
- `GET /` - API root endpoint

## 📁 Project Structure

```
ra-agent-1/
├── backend/                          # FastAPI Backend
│   ├── main.py                       # Main application and routes
│   ├── auth_routes.py                # Authentication endpoints
│   ├── admin_routes.py              # Admin management endpoints
│   ├── database.py                   # Database configuration
│   ├── db_models.py                  # SQLAlchemy models
│   ├── auth_utils.py                 # Authentication utilities
│   ├── activity_logger.py             # Activity logging
│   ├── embeddings.py                  # Gemini embedding generation
│   ├── vector_store.py               # ChromaDB integration
│   ├── ranker.py                     # Multi-factor relevance scoring
│   ├── explainer.py                  # LLM explanation generation
│   ├── screening.py                   # Screening questions generation
│   ├── assessment.py                 # Assessment evaluation
│   ├── rag_chat.py                   # RAG chat functionality
│   ├── pdf_processor.py              # PDF processing
│   ├── resume_parser.py              # Resume parsing
│   ├── url_scraper.py                # Profile URL scraping
│   ├── models.py                     # Pydantic schemas
│   ├── mock_data.py                  # Mock candidate data
│   ├── requirements.txt              # Python dependencies
│   └── env.example.txt               # Environment variables template
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── components/                # React components
│   │   │   ├── ui/                   # Shadcn UI components
│   │   │   ├── JobInputForm.tsx      # Job input form
│   │   │   ├── MatchResultsTable.tsx # Results display
│   │   │   ├── ScreeningQuestionsModal.tsx # Screening modal
│   │   │   ├── AssessmentReportModal.tsx # Assessment report
│   │   │   └── Navigation.tsx        # Navigation sidebar
│   │   ├── pages/                    # Page components
│   │   │   ├── Dashboard.tsx         # Main dashboard
│   │   │   ├── JobMatching.tsx       # Job matching page
│   │   │   ├── CandidateScreening.tsx # Screening page
│   │   │   ├── CandidateAssessment.tsx # Assessment page
│   │   │   ├── ChatWithProfiles.tsx  # Chat page
│   │   │   ├── Login.tsx             # Login page
│   │   │   ├── Register.tsx          # Registration page
│   │   │   ├── AdminDashboard.tsx    # Admin dashboard
│   │   │   └── AuthCallback.tsx      # OAuth callback
│   │   ├── services/
│   │   │   └── api.ts                # API client
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx       # Authentication context
│   │   ├── config/
│   │   │   └── api.ts                # API configuration
│   │   ├── lib/
│   │   │   └── utils.ts              # Utility functions
│   │   ├── App.tsx                   # Main app component
│   │   ├── main.tsx                  # App entry point
│   │   └── index.css                 # Global styles
│   ├── package.json                  # Node.js dependencies
│   ├── tailwind.config.js            # Tailwind configuration
│   └── vite.config.ts                # Vite configuration
├── deploy.sh                         # Cloud deployment script
├── docker-compose.local.yml          # Local Docker setup
├── cloudbuild.yaml                   # Google Cloud Build config
├── README.md                         # This file
└── PRODUCT_DOCUMENTATION.md          # Comprehensive product docs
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

## 📚 Documentation

### 📖 Product Documentation
- [**Product Documentation**](./PRODUCT_DOCUMENTATION.md) - Comprehensive product overview, features, and user guides
- [**Quickstart Guide**](./QUICKSTART.md) - Quick local setup instructions
- [**OAuth Setup Guide**](./OAUTH_SETUP.md) - Detailed OAuth configuration for Google and LinkedIn

### 🚀 Deployment & Infrastructure
- [**Deploy Quickstart**](./DEPLOY_QUICKSTART.md) - ⚡ Deploy to Google Cloud Run in 10 minutes
- [**Deployment Guide**](./DEPLOYMENT_GUIDE.md) - Complete deployment documentation
- [**Production Setup**](./PRODUCTION_SETUP.md) - Production configuration and best practices
- [**Deployment Summary**](./DEPLOYMENT_SUMMARY.md) - Overview of all deployment files

### 🛠️ Development & Technical
- [**Project Summary**](./PROJECT_SUMMARY.md) - Detailed project overview
- [**Implementation Plan**](./IMPLEMENTATION_PLAN.md) - Development plan and milestones
- [**Troubleshooting Guide**](./TROUBLESHOOTING.md) - Common issues and fixes
- [**Frontend Features**](./FRONTEND_FEATURES.md) - Dashboard and UI documentation

### ✨ Feature Documentation
- [**Authentication Feature**](./AUTHENTICATION_FEATURE.md) - Authentication system documentation
- [**Resume Upload Feature**](./RESUME_UPLOAD_FEATURE.md) - PDF upload and URL scraping documentation
- [**AI Parsing Feature**](./AI_PARSING_FEATURE.md) - AI-powered data extraction documentation
- [**Candidate Screening Feature**](./CANDIDATE_SCREENING_FEATURE.md) - Screening questions generation
- [**Candidate Assessment Feature**](./CANDIDATE_ASSESSMENT_FEATURE.md) - Voice-enabled assessments
- [**Chat with Profiles Feature**](./CHAT_WITH_PROFILES_FEATURE.md) - RAG-powered candidate chat

## License

MIT License - feel free to use this project for your own purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

