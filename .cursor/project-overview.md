# 🧠 Semantic Job–Candidate Matching Engine

An LLM-powered semantic matching system that aligns job descriptions and candidate profiles using embeddings and intelligent ranking.

## Stack
- **Frontend:** React + Tailwind + Zustand + Shadcn/UI
- **Backend:** FastAPI + Chroma + Gemini/SentenceTransformers
- **Integration:** REST API + JSON payloads
- **Goal:** Enable explainable, context-aware candidate ranking for recruiters.

## How to Run
```bash
# backend
cd backend
uvicorn main:app --reload

# frontend
cd frontend
npm run dev
