# Gemini API Initialization Fix

## Issue
The backend was failing to start with the following error:
```
TypeError: GenerativeModel.__init__() got an unexpected keyword argument 'api_key'
```

## Root Cause
The `GenerativeModel` class from `google.generativeai` doesn't accept `api_key` as a constructor parameter. Instead, the API key must be configured globally using `genai.configure()`.

## Fix Applied

### Before (Incorrect)
```python
from google.generativeai import GenerativeModel

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
model = GenerativeModel('gemini-2.0-flash-exp', api_key=GEMINI_API_KEY)  # ❌ Error
```

### After (Correct)
```python
import google.generativeai as genai

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)  # ✅ Configure globally first
model = genai.GenerativeModel('gemini-2.0-flash-exp')  # ✅ No api_key parameter
```

## File Modified
- `backend/assessment.py` - Fixed Gemini API initialization

## Status
✅ **Fixed** - Backend should now start successfully

## Verification
To verify the fix works:
```bash
cd backend
python3 -c "from assessment import evaluate_assessment; print('Success!')"
```

If successful, you should see no errors.

