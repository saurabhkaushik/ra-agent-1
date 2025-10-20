"""
Pydantic schemas for Assessment Report API requests and responses
"""
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Dict, Any
from datetime import datetime
import json

class QuestionScoreData(BaseModel):
    """Individual question score data"""
    question: str
    answer: str
    score: float
    feedback: str

class AssessmentReportBase(BaseModel):
    """Base assessment report schema"""
    candidate_name: str = Field(..., description="Name of the candidate")
    candidate_id: Optional[str] = Field(None, description="ID of the candidate in vector store")
    job_title: str = Field(..., description="Job title for the assessment")
    job_description: str = Field(..., description="Job description text")
    average_score: str = Field(..., description="Average score as string")
    total_score: str = Field(..., description="Total score as string")
    hiring_recommendation: str = Field(..., description="Hiring recommendation")
    question_scores: List[QuestionScoreData] = Field(..., description="Individual question scores")
    questions_and_answers: Optional[str] = Field(None, description="Plain text of questions and answers")
    overall_assessment: str = Field(..., description="Overall assessment text")
    strengths: Optional[List[str]] = Field(None, description="List of candidate strengths")
    areas_for_improvement: Optional[List[str]] = Field(None, description="Areas for improvement")
    recommendations: Optional[List[str]] = Field(None, description="Recommendations")

class AssessmentReportCreate(AssessmentReportBase):
    """Schema for creating a new assessment report"""
    pass

class AssessmentReportUpdate(BaseModel):
    """Schema for updating an assessment report"""
    candidate_name: Optional[str] = None
    candidate_id: Optional[str] = None
    job_title: Optional[str] = None
    job_description: Optional[str] = None
    average_score: Optional[str] = None
    total_score: Optional[str] = None
    hiring_recommendation: Optional[str] = None
    question_scores: Optional[List[QuestionScoreData]] = None
    questions_and_answers: Optional[str] = None
    overall_assessment: Optional[str] = None
    strengths: Optional[List[str]] = None
    areas_for_improvement: Optional[List[str]] = None
    recommendations: Optional[List[str]] = None

class AssessmentReportResponse(AssessmentReportBase):
    """Schema for assessment report response"""
    id: int
    created_by: int
    created_at: datetime
    updated_at: datetime
    is_active: bool
    
    @field_validator('question_scores', mode='before')
    @classmethod
    def parse_question_scores(cls, v):
        """Parse question_scores from JSON string if needed"""
        if isinstance(v, str):
            try:
                return json.loads(v)
            except json.JSONDecodeError:
                return []
        return v
    
    @field_validator('strengths', mode='before')
    @classmethod
    def parse_strengths(cls, v):
        """Parse strengths from JSON string if needed"""
        if isinstance(v, str):
            try:
                return json.loads(v)
            except json.JSONDecodeError:
                return []
        return v
    
    @field_validator('areas_for_improvement', mode='before')
    @classmethod
    def parse_areas_for_improvement(cls, v):
        """Parse areas_for_improvement from JSON string if needed"""
        if isinstance(v, str):
            try:
                return json.loads(v)
            except json.JSONDecodeError:
                return []
        return v
    
    @field_validator('recommendations', mode='before')
    @classmethod
    def parse_recommendations(cls, v):
        """Parse recommendations from JSON string if needed"""
        if isinstance(v, str):
            try:
                return json.loads(v)
            except json.JSONDecodeError:
                return []
        return v

class AssessmentReportListResponse(BaseModel):
    """Schema for paginated assessment reports list"""
    reports: List[AssessmentReportResponse]
    total: int
    page: int
    size: int
    total_pages: int

class AssessmentReportSearchParams(BaseModel):
    """Schema for assessment report search parameters"""
    candidate_name: Optional[str] = None
    job_title: Optional[str] = None
    hiring_recommendation: Optional[str] = None
    min_score: Optional[float] = None
    max_score: Optional[float] = None
    created_after: Optional[datetime] = None
    created_before: Optional[datetime] = None
    page: int = Field(1, ge=1)
    size: int = Field(10, ge=1, le=100)
