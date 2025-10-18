# Assessment Report Not Showing - Troubleshooting Guide

## Issue
After clicking "Submit Assessment", the evaluation report modal is not appearing.

## Debugging Steps Added

### Frontend Logging (CandidateAssessment.tsx)
Added console.log statements to track the flow:
- 🚀 Starting assessment evaluation
- 📡 Calling evaluation API
- ✅ Evaluation received
- 📊 Report modal opened
- ❌ Any errors
- 🏁 Submission complete

### Backend Logging (main.py)
Added print statements to track the backend:
- 🚀 Evaluation request received
- ✅ Candidate found
- 🤖 Starting LLM evaluation
- ✅ LLM evaluation complete
- 📤 Sending response
- ❌ Any errors

## How to Debug

### Step 1: Open Browser Developer Tools
1. Open your browser (Chrome/Edge recommended)
2. Press `F12` or `Cmd+Option+I` (Mac) / `Ctrl+Shift+I` (Windows)
3. Go to the **Console** tab

### Step 2: Monitor Backend Terminal
Watch the backend terminal for log messages

### Step 3: Complete an Assessment
1. Navigate to "Candidate Assessment"
2. Select a candidate
3. Enter job description
4. Click "Start Assessment"
5. Answer questions (at least a few)
6. Click "Submit Assessment"

### Step 4: Check Console Output

## Common Issues & Solutions

### Issue 1: Network Error (CORS)
**Symptoms:**
- Frontend console shows CORS error
- No response from backend

**Solution:**
Check that `FRONTEND_URL` in backend is correct and CORS is properly configured.

### Issue 2: Authentication Error
**Symptoms:**
- 401 Unauthorized error
- Redirected to login page

**Solution:**
- Check if user is logged in
- Verify auth token is valid
- Check backend authentication middleware

### Issue 3: Candidate Not Found (404)
**Symptoms:**
- Backend logs: "❌ Candidate not found"
- Frontend shows alert with 404 error

**Solution:**
- Verify candidate ID is correct
- Check that candidates are loaded in the database

### Issue 4: LLM API Error
**Symptoms:**
- Backend logs show error during LLM evaluation
- Error message about Gemini API

**Solution:**
```bash
# Check GEMINI_API_KEY is set
cd backend
python3 -c "import os; from dotenv import load_dotenv; load_dotenv(); print('API Key:', 'SET' if os.getenv('GEMINI_API_KEY') else 'NOT SET')"
```

If NOT SET:
- Ensure `.env` file exists with `GEMINI_API_KEY=your_key`
- Or set environment variable: `export GEMINI_API_KEY=your_key`

### Issue 5: Modal Not Opening
**Symptoms:**
- Frontend console shows "✅ Evaluation received"
- Frontend console shows "📊 Report modal opened"
- But modal doesn't appear visually

**Possible Causes:**
1. **CSS/Z-Index Issue**: Modal might be behind other elements
2. **Dialog Component Issue**: Shadcn dialog might not be properly configured
3. **State Not Updating**: React state update timing issue

**Debug Steps:**
```javascript
// Check in browser console after submission:
// 1. Check state
console.log('Modal open:', reportModalOpen);
console.log('Report data:', assessmentReport);

// 2. Check if modal element exists in DOM
document.querySelector('[role="dialog"]');
```

**Solutions:**
1. Check `AssessmentReportModal` is imported correctly
2. Verify Shadcn Dialog dependencies are installed
3. Check for conflicting z-index in CSS
4. Try adding a small delay before opening modal:
   ```typescript
   setTimeout(() => {
     setReportModalOpen(true);
   }, 100);
   ```

### Issue 6: Empty Response
**Symptoms:**
- Backend completes successfully
- Frontend receives response
- But response data is empty/null

**Debug:**
Check backend response structure matches frontend interface:
```typescript
// Frontend expects:
interface AssessmentEvaluationResponse {
  candidate_id: string;
  candidate_name: string;
  job_title: string;
  question_scores: QuestionScore[];
  average_score: number;
  total_score: number;
  overall_assessment: string;
  strengths: string[];
  areas_for_improvement: string[];
  recommendations: string[];
  hiring_recommendation: string;
}
```

## Testing Checklist

### Prerequisites
- [ ] Backend running on correct port
- [ ] Frontend running and connected to backend
- [ ] User is logged in
- [ ] GEMINI_API_KEY is set
- [ ] At least one candidate exists

### Test Steps
1. [ ] Navigate to "Candidate Assessment"
2. [ ] Can see candidate list
3. [ ] Can select a candidate
4. [ ] Can enter job description (50+ chars)
5. [ ] "Start Assessment" button works
6. [ ] 10 questions appear
7. [ ] Can type in answer fields
8. [ ] "Submit Assessment" button enabled
9. [ ] Click "Submit Assessment"
10. [ ] Button shows "Evaluating..." state
11. [ ] Check browser console for logs
12. [ ] Check backend terminal for logs
13. [ ] Modal appears after evaluation
14. [ ] Report shows all sections
15. [ ] Can close modal

## Quick Fixes to Try

### Fix 1: Restart Both Servers
```bash
# Kill both servers
# Ctrl+C in both terminals

# Backend
cd backend
python main.py

# Frontend (new terminal)
cd frontend
npm run dev
```

### Fix 2: Clear Browser Cache
1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

### Fix 3: Check Network Tab
1. Open DevTools → Network tab
2. Click "Submit Assessment"
3. Look for `/api/evaluate-assessment` request
4. Check:
   - Status code (should be 200)
   - Response data
   - Any errors

### Fix 4: Simplify Test
Try with minimal data first:
- Select any candidate
- Enter simple job description: "Software developer with 3 years experience"
- Answer just 1-2 questions with short text
- Submit

## Expected Behavior

### Success Flow:
```
1. User clicks "Submit Assessment"
   ↓
2. Button shows "Evaluating..."
   ↓
3. Frontend console: 🚀 Starting assessment evaluation
   ↓
4. Frontend console: 📡 Calling evaluation API
   ↓
5. Backend logs: 🚀 Evaluation request received
   ↓
6. Backend logs: ✅ Candidate found
   ↓
7. Backend logs: 🤖 Starting LLM evaluation
   ↓
8. [5-15 seconds for LLM processing]
   ↓
9. Backend logs: ✅ LLM evaluation complete
   ↓
10. Backend logs: 📤 Sending response
    ↓
11. Frontend console: ✅ Evaluation received
    ↓
12. Frontend console: 📊 Report modal opened
    ↓
13. Modal appears with report
    ↓
14. User sees comprehensive evaluation
```

## Still Not Working?

### Collect Debug Information:

1. **Frontend Console Output**:
   - Copy all console messages
   - Look for red error messages

2. **Backend Terminal Output**:
   - Copy all log messages
   - Look for stack traces

3. **Network Request**:
   - Open DevTools → Network tab
   - Find `/api/evaluate-assessment` request
   - Right-click → Copy as cURL
   - Copy response body

4. **Browser Info**:
   - Browser name and version
   - Operating system

### Create a Minimal Test Case:

```bash
# Test backend directly with curl
curl -X POST http://localhost:8000/api/evaluate-assessment \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -d '{
    "candidate_id": "CANDIDATE_ID",
    "job_text": "Software developer with 3 years experience in Python",
    "answers": [
      {"question": "Test question?", "answer": "Test answer"}
    ]
  }'
```

## Contact/Next Steps

With the added logging, you should now be able to see exactly where the flow breaks:
- If no frontend logs appear → Check if button click is working
- If frontend logs but no backend logs → Network/CORS issue
- If backend starts but fails → Check backend error details
- If backend succeeds but modal doesn't open → Frontend modal issue

Use the console/terminal output to identify the exact failure point.

