# 🧩 Backend Tasks: Semantic Job–Candidate Matching Engine

## Goal
Implement REST APIs and semantic matching logic using Python (FastAPI), vector store (Milvus / FAISS), and OpenAI embeddings.

---

### 🧠 Task 1: Embedding Service
**Prompt:**
> Create `embeddings.py` that:
> - Generates vector embeddings for job descriptions and candidate profiles.
> - Uses Gemini `text-embedding-3-large` or SentenceTransformers model.
> - Supports batch encoding and normalization.

---

### 🔍 Task 2: Vector Store Integration
**Prompt:**
> Build `vector_store.py` with functions:
> - `store_candidate_embeddings(candidate_id, embedding)`
> - `query_similar_candidates(job_embedding, top_k=10)`
> Use Chroma DB for semantic similarity search.

---

### 🧮 Task 3: Relevance Ranker
**Prompt:**
> Implement `ranker.py` that:
> - Combines semantic similarity, experience, and keyword overlap.
> - Outputs a relevance score (0–1).
> - Returns ranked candidate list.

---

### 💬 Task 4: Explanation Generator
**Prompt:**
> In `explainer.py`, create `generate_explanation(job_text, candidate_profile)`:
> - Use LLM (Gemini models) to produce a short reasoning summary:
>   “Candidate matches due to experience with X, similar projects in Y, and relevant education in Z.”
> - Cache explanations for reuse.

---

### 🌐 Task 5: REST API Endpoints
**Prompt:**
> Create routes under `/api/match`:
> - `POST /api/match`: accepts job text, returns ranked candidates.
> - `GET /api/explain/{candidate_id}`: returns generated explanation.
> Use FastAPI routers and Pydantic schemas.

---

### 🧰 Task 6: Health & Logging
**Prompt:**
> Add `/health` endpoint returning system status.
> Add structured logging (job text length, top candidate scores) for observability.

---

### 🧩 Task 7: Integration & Testing
**Prompt:**
> Write integration test for matching endpoint:
> - Mock candidate dataset with embeddings.
> - Validate top match correctness and latency < 2s.
