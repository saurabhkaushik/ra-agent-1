# Botreload — Recruit Agent (RA Agent)

**Find. Assess. Hire. Smarter.**

An AI-native recruitment platform that turns job descriptions into ranked, explainable candidate matches — then carries that context through screening, voice assessment, and recruiter chat. Built for teams that need semantic search over talent data, not keyword filters.

---

## Why this exists

Traditional ATS search fails when resumes don’t share the same vocabulary as the job description. Botreload treats hiring as a **retrieval + reasoning** problem:

1. **Embed** roles and profiles into a shared semantic space  
2. **Retrieve** candidates with vector similarity  
3. **Re-rank** with structured signals (skills, experience)  
4. **Explain** every recommendation in natural language  
5. **Act** — screen, assess, and chat against the same evidence store  

The result is a recruiter workflow that is faster, more consistent, and auditable.

---

## Product capabilities

| Capability | What recruiters get |
|---|---|
| **Semantic job–candidate matching** | Ranked shortlists from meaning, not exact keywords |
| **Explainable AI** | Per-candidate rationale grounded in profile + JD |
| **Multi-source talent discovery** | Internal vector index + ATS/portals (Bullhorn, Pearch.ai, Clado) |
| **Resume & profile ingestion** | PDF upload with AI parsing, LinkedIn/GitHub URL scrape, manual entry |
| **AI screening** | JD- and profile-aware screening questions |
| **Voice-enabled assessment** | Browser speech-to-text + Gemini evaluation reports |
| **RAG chat over talent** | Ask natural-language questions across the candidate corpus |
| **Auth & admin** | Google/LinkedIn OAuth, JWT sessions, RBAC (Recruiter / Manager / Admin), activity audit |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│  Frontend — React 19 · TypeScript · Vite · Tailwind · Zustand            │
│  Job matching · Screening · Assessment · Chat · Admin · Portal search    │
└──────────────────────────────────┬───────────────────────────────────────┘
                                   │ HTTPS / REST (JWT)
┌──────────────────────────────────▼───────────────────────────────────────┐
│  Backend — FastAPI · SQLAlchemy · Authlib                                │
│                                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐ │
│  │ Embeddings  │  │ Vector      │  │ Multi-factor │  │ LLM services  │ │
│  │ Gemini      │──│ Store       │──│ Ranker       │──│ explain ·     │ │
│  │ text-emb-004│  │ ChromaDB    │  │ 60/25/15     │  │ screen ·      │ │
│  └─────────────┘  └─────────────┘  └──────────────┘  │ assess · RAG  │ │
│                                                       └───────────────┘ │
│  ┌────────────────────────────┐  ┌────────────────────────────────────┐ │
│  │ Relational store           │  │ External talent APIs               │ │
│  │ Users · JDs · Assessments  │  │ Bullhorn · Pearch.ai · Clado       │ │
│  │ Activity logs (SQLite/PG)  │  └────────────────────────────────────┘ │
│  └────────────────────────────┘                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                   │
                    Google Cloud Run · Artifact Registry · Cloud Build
```

### Matching pipeline

```
Job description
      │
      ▼
 Gemini embedding (text-embedding-004)
      │
      ▼
 ChromaDB nearest-neighbor retrieval
      │
      ▼
 Multi-factor ranker
   • Semantic similarity …… 60%
   • Skill keyword overlap … 25%
   • Experience fit ……… 15%
      │
      ▼
 Ranked shortlist + optional Gemini explanation
```

### Design principles

- **Separation of concerns** — embeddings, retrieval, ranking, and generation are independent modules (`embeddings.py`, `vector_store.py`, `ranker.py`, `explainer.py`, `rag_chat.py`, …)  
- **Evidence over vibes** — explanations and chat answers are grounded in retrieved profile text  
- **Pluggable talent sources** — portal integrations share a common `RecruitmentPortalAPI` contract and normalize to `ProfileResult`  
- **Security by default** — OAuth 2.0, JWT, bcrypt, role-gated routes, activity logging  
- **Deployable as services** — containerized frontend/backend, Cloud Run–ready with `cloudbuild.yaml` / `deploy-podman.sh`

---

## Tech stack

| Layer | Choices |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS 4, Zustand, Axios, React Router |
| **Backend** | FastAPI, Pydantic, Uvicorn, SQLAlchemy, Authlib, python-jose |
| **AI** | Google Gemini (`text-embedding-004`, `gemini-2.0-flash-exp`) |
| **Vector DB** | ChromaDB (persistent) |
| **App DB** | SQLite (dev) / PostgreSQL (prod) |
| **Integrations** | Bullhorn REST (Lucene search), Pearch.ai, Clado; PDF (PyPDF2); HTML scrape (BeautifulSoup) |
| **Infra** | Docker/Podman, Google Cloud Run, Artifact Registry, Cloud Build |

---

## Repository layout

```
ra-agent-1/
├── backend/                    # FastAPI service
│   ├── main.py                 # App entry, matching & candidate APIs
│   ├── embeddings.py           # Gemini embedding client
│   ├── vector_store.py         # ChromaDB persistence & query
│   ├── ranker.py               # Weighted relevance scoring
│   ├── explainer.py            # Match explanations
│   ├── screening.py            # Screening question generation
│   ├── assessment.py           # Assessment evaluation
│   ├── rag_chat.py             # Retrieval-augmented chat
│   ├── resume_parser.py        # AI resume structuring
│   ├── recruitment_portals.py  # Bullhorn / Pearch / Clado
│   ├── auth_routes.py          # Auth & OAuth
│   ├── admin_routes.py         # Admin & activity
│   └── Dockerfile
├── frontend/                   # React SPA
│   └── src/pages/              # Matching, screening, assessment, chat, admin
├── cloudbuild.yaml             # GCP CI/CD
├── deploy-podman.sh            # Cloud Run deploy via Podman
├── start-local.sh              # One-shot local bring-up
├── PRODUCT_DOCUMENTATION.md
├── FEATURE_SUMMARY.md
├── QUICKSTART.md
└── BULLHORN_INTEGRATION_SETUP.md
```

---

## Quick start

**Prerequisites:** Python 3.9+, Node.js 20.13+, [Gemini API key](https://makersuite.google.com/app/apikey)

```bash
# Option A — helper script
./start-local.sh

# Option B — manual
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp env.example.txt .env   # set GEMINI_API_KEY (and OAuth if needed)
python main.py            # → http://localhost:8000

cd frontend
npm install && npm run dev   # → http://localhost:5173
```

On first backend start, ChromaDB is initialized and seed candidates are embedded for immediate demos.

API docs (Swagger): `http://localhost:8000/docs`

More detail: [QUICKSTART.md](./QUICKSTART.md)

---

## Core API surface

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/match` | Semantic match + multi-factor ranking |
| `GET` | `/api/explain/{id}` | LLM explanation for a match |
| `POST` | `/api/screening-questions` | Generate screening questions |
| `POST` | `/api/evaluate-assessment` | Score assessment responses |
| `POST` | `/api/chat` | RAG chat over candidates |
| `POST` | `/api/candidates/upload-resume` | PDF → parse → embed |
| `POST` | `/api/candidates/scrape-url` | Profile URL → parse → embed |
| `POST` | `/api/recruitment-portals/search` | Multi-portal talent search |
| `GET` | `/health` | Service / vector-store health |

Auth (`/auth/*`) and admin (`/admin/*`) routes support OAuth callbacks, JWT sessions, and user management.

---

## Deployment

Production target: **Google Cloud Run** (separate frontend and backend services).

```bash
# Configure secrets
cp .env.gcp.example .env.gcp   # fill Gemini, OAuth, JWT, etc.

# Deploy with Podman + gcloud
./deploy-podman.sh
```

CI path: `cloudbuild.yaml` builds and pushes images to Artifact Registry, then deploys both services. Backend is sized for embedding workloads (e.g. 2 CPU / 8Gi in the sample config).

---

## Security & roles

- **OAuth 2.0** — Google and LinkedIn  
- **JWT** — short-lived session tokens  
- **RBAC** — Recruiter · Manager · Admin  
- **Audit** — activity logging for compliance-minded teams  
- **Secrets** — env-based configuration; never commit `.env` / `.env.gcp`

---

## Performance (local / demo scale)

| Step | Typical latency |
|---|---|
| Embedding generation | ~200–500 ms |
| Vector search | ~50–100 ms |
| Ranking | ~10–20 ms |
| End-to-end match | &lt; 1 s (seed corpus) |
| Explanation / assessment | ~1–2 s (cached where applicable) |

ChromaDB and Cloud Run horizontal scaling support larger corpora; relational data can move to PostgreSQL via `DATABASE_URL`.

---

## Documentation

| Doc | Contents |
|---|---|
| [PRODUCT_DOCUMENTATION.md](./PRODUCT_DOCUMENTATION.md) | Product overview, workflows, UX, security |
| [FEATURE_SUMMARY.md](./FEATURE_SUMMARY.md) | Feature inventory |
| [QUICKSTART.md](./QUICKSTART.md) | Fastest path to a running stack |
| [BULLHORN_INTEGRATION_SETUP.md](./BULLHORN_INTEGRATION_SETUP.md) | Bullhorn auth, Lucene search, env vars |

---

## License

MIT — use and adapt freely.
