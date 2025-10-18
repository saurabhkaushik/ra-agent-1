# 🎨 Frontend Tasks: Semantic Job–Candidate Matching Engine

## Goal
Build a simple recruiter-facing UI to input a Job Description, trigger matching, and visualize results with explainability.

---

### 🧩 Task 1: Create Job Description Input Form
**Prompt:**
> Build a React component `JobInputForm.tsx` using Tailwind and Shadcn/UI.  
> It should allow the recruiter to:
> - Paste or upload a job description (text file)
> - Click “Find Matches”
> - On submit, call `/api/match` endpoint with job text.
> Include clean placeholder text, responsive layout, and loading spinner.

---

### 🧩 Task 2: Create Match Results Table
**Prompt:**
> Create `MatchResultsTable.tsx` to display top matched candidates.  
> Columns: Name, Skill Match %, Experience Match %, Relevance Score, “Explain” button.  
> Fetch results from `/api/match` endpoint and render dynamically.

---

### 🧩 Task 3: Candidate Explanation Modal
**Prompt:**
> Implement `CandidateCard.tsx` to show match reasoning using LLM output.  
> When “Explain” is clicked, call `/api/explain/{candidate_id}` to fetch reasoning.  
> Display explanation text and highlighted matching skills.

---

### 🧩 Task 4: Integration Page
**Prompt:**
> Create page `SemanticMatcher.tsx` that combines JobInputForm + MatchResultsTable + CandidateCard modal.  
> Use Zustand for state management.  
> Add navigation and simple title header: “Semantic Job–Candidate Matching”.

---

### 🧩 Task 5: Frontend API Service
**Prompt:**
> Create `/services/api.ts` for all backend calls.  
> Use Axios and export:
> - `findMatches(jobText: string)`
> - `getExplanation(candidateId: string)`
> Add error handling and loading indicators.
