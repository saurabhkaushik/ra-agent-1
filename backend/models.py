from pydantic import BaseModel, Field
from typing import List, Optional

class JobMatchRequest(BaseModel):
    """Request model for job matching"""
    job_text: str = Field(..., min_length=50, description="Job description text")

class CandidateMatch(BaseModel):
    """Model for a matched candidate"""
    id: str
    name: str
    skills: List[str]
    experience: str
    relevance_score: float = Field(..., ge=0.0, le=1.0)
    education: Optional[str] = None
    projects: Optional[List[str]] = None

class MatchResponse(BaseModel):
    """Response model for job matching"""
    matches: List[dict]
    processing_time: float

class ExplanationResponse(BaseModel):
    """Response model for candidate explanation"""
    candidate_id: str
    explanation: str

class CandidateUpload(BaseModel):
    """Request model for uploading a new candidate"""
    name: str = Field(..., min_length=1, description="Candidate's full name")
    skills: List[str] = Field(..., min_items=1, description="List of skills")
    experience: str = Field(..., min_length=1, description="Years of experience")
    education: str = Field(..., min_length=1, description="Educational background")
    projects: List[str] = Field(default=[], description="List of key projects")

class ScreeningQuestionsRequest(BaseModel):
    """Request model for generating screening questions"""
    candidate_id: str = Field(..., description="ID of the candidate to screen")
    job_text: str = Field(..., min_length=50, description="Job description text")

class ScreeningQuestionsResponse(BaseModel):
    """Response model for screening questions"""
    candidate_id: str
    candidate_name: str
    questions: List[str]

class AssessmentAnswer(BaseModel):
    """Model for a single assessment answer"""
    question: str = Field(..., description="The question text")
    answer: str = Field(..., description="The candidate's answer")

class AssessmentEvaluationRequest(BaseModel):
    """Request model for evaluating a candidate assessment"""
    candidate_id: str = Field(..., description="ID of the candidate")
    job_text: str = Field(..., min_length=50, description="Job description text")
    answers: List[AssessmentAnswer] = Field(..., min_items=1, description="List of question-answer pairs")

class QuestionScore(BaseModel):
    """Model for a single question score"""
    question: str
    answer: str
    score: float = Field(..., ge=0.0, le=10.0, description="Score out of 10")
    feedback: str

class AssessmentEvaluationResponse(BaseModel):
    """Response model for assessment evaluation"""
    candidate_id: str
    candidate_name: str
    job_title: str
    question_scores: List[QuestionScore]
    average_score: float = Field(..., ge=0.0, le=10.0)
    total_score: float = Field(..., ge=0.0, le=100.0)
    overall_assessment: str
    strengths: List[str]
    areas_for_improvement: List[str]
    recommendations: List[str]
    hiring_recommendation: str

class ChatMessage(BaseModel):
    """Model for a chat message"""
    role: str = Field(..., description="Role: 'user' or 'assistant'")
    content: str = Field(..., description="Message content")

class ChatRequest(BaseModel):
    """Request model for chat with profiles"""
    query: str = Field(..., min_length=1, description="User's question or query")
    chat_history: List[ChatMessage] = Field(default=[], description="Previous chat messages")
    top_k: int = Field(default=5, ge=1, le=10, description="Number of candidates to retrieve")

class CandidateReference(BaseModel):
    """Model for a candidate reference in chat response"""
    id: str
    name: str
    skills: List[str]
    experience: str
    similarity_score: float

class ChatResponse(BaseModel):
    """Response model for chat with profiles"""
    response: str = Field(..., description="AI-generated response")
    relevant_candidates: List[CandidateReference] = Field(..., description="Relevant candidate profiles")
    query: str = Field(..., description="Original user query")
    is_candidate_search: bool = Field(..., description="Whether this is a candidate search query")

