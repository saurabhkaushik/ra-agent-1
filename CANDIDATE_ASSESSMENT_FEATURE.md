# Candidate Assessment Feature

## 📋 Overview

The **Candidate Assessment** feature provides an interactive assessment interface where candidates can answer job-specific questions using either text input or voice recording. This feature leverages AI-generated screening questions tailored to both the candidate's profile and the job description.

---

## ✨ Key Features

### 1. **Candidate Selection**
- Browse and search through all available candidates
- Filter by name or skills
- View candidate details (skills, experience, education)
- Select a candidate to begin assessment

### 2. **Job Description Input**
- Enter detailed job description (minimum 50 characters)
- Real-time character counter
- Validation before starting assessment

### 3. **AI-Generated Assessment Questions**
- 10 tailored questions generated using Google Gemini
- Questions assess candidate suitability for the specific role
- Based on both candidate profile and job requirements

### 4. **Voice Recording Feature** 🎤
- Speech-to-text conversion for each question
- Real-time transcription as you speak
- Edit transcribed text before submitting
- Browser-based (uses Web Speech API)
- Works in Chrome, Edge, and other modern browsers

### 5. **Progress Tracking**
- Visual progress indicator (X/10 questions answered)
- Check marks for completed questions
- Warning for unanswered questions before submission

### 6. **Flexible Answer Input**
- Type answers manually
- Record answers using voice
- Edit recorded answers
- Character counter for each answer

---

## 🎯 User Flow

### Step 1: Select Candidate
1. Navigate to **Candidate Assessment** from the left menu
2. Search or browse through the candidate list
3. Click on a candidate to select them
4. Selected candidate will be highlighted in blue

### Step 2: Enter Job Description
1. Scroll to the "Job Description" section
2. Enter or paste the job description
3. Ensure at least 50 characters are entered
4. Green checkmark appears when ready

### Step 3: Start Assessment
1. Click **"Start Assessment"** button
2. System generates 10 AI-tailored questions
3. Assessment page opens with all questions

### Step 4: Answer Questions
For each question, you can either:

**Option A: Type Answer**
- Click in the text area
- Type your answer
- Move to next question

**Option B: Voice Recording**
- Click **"Record Answer"** button
- Allow microphone access (if prompted)
- Start speaking your answer
- Watch text appear in real-time
- Click **"Stop Recording"** when done
- Edit text if needed

### Step 5: Submit Assessment
1. Review all answers
2. Click **"Submit Assessment"**
3. Confirm submission (warns about unanswered questions)
4. Assessment is submitted successfully

---

## 🎙️ Voice Recording Details

### Browser Compatibility
- ✅ **Chrome** (Desktop & Android)
- ✅ **Microsoft Edge**
- ✅ **Safari** (macOS/iOS with limitations)
- ❌ **Firefox** (limited support)

### Requirements
- Microphone access permission
- Stable internet connection
- Modern browser with Web Speech API support

### How It Works
1. Uses browser's built-in Speech Recognition API
2. Continuous recording mode (keeps recording until stopped)
3. Real-time interim results while speaking
4. Final transcription appended to text area
5. Can edit transcribed text before submitting

### Troubleshooting Voice Recording
- **"No speech detected"**: Speak louder or check microphone
- **"Microphone access denied"**: Enable permissions in browser settings
- **Not working in browser**: Switch to Chrome or Edge
- **Poor transcription**: Speak clearly and at a moderate pace

---

## 📱 User Interface

### Setup Page
```
┌─────────────────────────────────────────────────────────┐
│  Candidate Assessment                                    │
│  Select a candidate and provide a job description       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Left Column:                    Right Column:          │
│  ┌─────────────────┐            ┌──────────────┐       │
│  │ Select Candidate│            │ Instructions │       │
│  │  🔍 Search      │            │              │       │
│  │  - Candidate 1  │            │ How it works │       │
│  │  - Candidate 2  │            │ Voice feature│       │
│  │  - Candidate 3  │            │              │       │
│  └─────────────────┘            └──────────────┘       │
│  ┌─────────────────┐                                   │
│  │ Job Description │                                   │
│  │  [Text Area]    │                                   │
│  └─────────────────┘                                   │
│                                                         │
│  [         Start Assessment         ]                  │
└─────────────────────────────────────────────────────────┘
```

### Assessment Page
```
┌─────────────────────────────────────────────────────────┐
│  Candidate Assessment                                    │
│  Candidate: John Doe                    Progress: 5/10  │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ❶ What is your experience with React?           ✓     │
│  ┌─────────────────────────────────────────────┐       │
│  │ [Answer text area]                           │       │
│  │                                               │       │
│  └─────────────────────────────────────────────┘       │
│  [🎤 Record Answer]              123 characters         │
│                                                          │
│  ❷ Describe a challenging project you worked on        │
│  ┌─────────────────────────────────────────────┐       │
│  │ [Answer text area]                           │       │
│  │                                               │       │
│  └─────────────────────────────────────────────┘       │
│  [🔴 Stop Recording]  🔴 Recording...                  │
│                                                          │
│  ... (8 more questions)                                 │
│                                                          │
│  Answered 5 of 10 questions                            │
│  [Cancel]                    [✓ Submit Assessment]     │
└─────────────────────────────────────────────────────────┘
```

---

## 🔧 Technical Implementation

### Frontend Components
**File**: `frontend/src/pages/CandidateAssessment.tsx`

**Key Technologies**:
- React Hooks (useState, useEffect, useRef)
- Web Speech API (`SpeechRecognition`)
- Shadcn UI components
- Lucide React icons

**State Management**:
- Candidate list and selection
- Job description input
- Assessment questions
- Answer tracking
- Recording state

**Voice Recording Implementation**:
```typescript
// Initialize Speech Recognition
const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
const recognition = new SpeechRecognition();
recognition.continuous = true;  // Keep recording
recognition.interimResults = true;  // Show real-time results
recognition.lang = 'en-US';

// Handle results
recognition.onresult = (event) => {
  // Process and update answer text
};
```

### API Integration
**Endpoint**: Uses existing `/api/screening-questions` endpoint

**Request**:
```json
{
  "candidate_id": "candidate-123",
  "job_text": "Full job description..."
}
```

**Response**:
```json
{
  "candidate_id": "candidate-123",
  "candidate_name": "John Doe",
  "questions": [
    "Question 1...",
    "Question 2...",
    ...
  ]
}
```

### Navigation
**Route**: `/assessment`  
**Menu Item**: "Candidate Assessment" with FileCheck icon  
**Position**: Between "Candidate Screening" and "Candidates"

---

## 🎨 Design Highlights

### Visual Features
- **Color-coded progress**: Blue for active, green for completed
- **Real-time feedback**: Recording indicator with pulsing animation
- **Responsive layout**: Works on desktop and tablet
- **Accessibility**: Clear labels and keyboard navigation
- **Visual hierarchy**: Question numbers, check marks, progress tracking

### User Experience
- **Search & filter**: Quick candidate lookup
- **Validation**: Prevents starting with incomplete data
- **Confirmation dialogs**: Warns before canceling or submitting
- **Error handling**: Clear error messages
- **Loading states**: Spinners for async operations

---

## 📊 Use Cases

### 1. Initial Candidate Screening
- HR selects candidate from pool
- Enters job description for open position
- Candidate completes assessment
- HR reviews answers to determine fit

### 2. Remote Interviews
- Candidate completes assessment independently
- Uses voice recording for natural responses
- No scheduling required
- Standardized questions for all candidates

### 3. Skills Assessment
- Technical questions tailored to role
- Candidate demonstrates knowledge
- Voice or text responses based on preference
- Comprehensive evaluation

---

## 🚀 Future Enhancements

### Potential Features
- [ ] **AI Scoring**: Automatic evaluation of answers
- [ ] **Video Recording**: Add video option for answers
- [ ] **Timer**: Add time limits per question
- [ ] **Save Draft**: Save progress and resume later
- [ ] **Email Integration**: Send assessment link to candidates
- [ ] **Analytics**: Track completion rates and scores
- [ ] **Custom Questions**: Allow manual question addition
- [ ] **Multi-language**: Support for non-English assessments

### Voice Recording Improvements
- [ ] Audio quality indicator
- [ ] Playback recorded audio
- [ ] Noise cancellation
- [ ] Language selection
- [ ] Offline mode

---

## 📝 Notes

### Best Practices
1. **Ensure quiet environment** for voice recording
2. **Speak clearly** for better transcription
3. **Review answers** before submitting
4. **Allow microphone access** when prompted
5. **Use Chrome/Edge** for best voice experience

### Limitations
- Voice recording requires microphone access
- Internet connection needed for transcription
- Browser compatibility varies
- No audio storage (text-only)
- English language optimized

---

## 🎉 Summary

The **Candidate Assessment** feature provides a modern, flexible way to evaluate candidates through:
- AI-generated tailored questions
- Voice-to-text recording capability
- Intuitive user interface
- Progress tracking and validation
- Seamless integration with existing candidate data

This feature enhances the recruitment process by enabling efficient, standardized, and accessible candidate assessments.

---

**Version**: 1.0  
**Last Updated**: October 2025  
**Status**: ✅ Production Ready

