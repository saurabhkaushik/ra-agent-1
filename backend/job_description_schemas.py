"""
Pydantic schemas for Job Description management
"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Union
from datetime import datetime
import json

class JobDescriptionBase(BaseModel):
    """Base job description schema"""
    title: str = Field(..., min_length=1, max_length=255, description="Job title")
    company: str = Field(..., min_length=1, max_length=255, description="Company name")
    description: str = Field(..., min_length=1, description="Job description")
    requirements: Optional[str] = Field(None, description="Job requirements")
    location: Optional[str] = Field(None, max_length=255, description="Job location")
    salary_range: Optional[str] = Field(None, max_length=100, description="Salary range")
    employment_type: Optional[str] = Field(None, max_length=50, description="Employment type")
    experience_level: Optional[str] = Field(None, max_length=50, description="Experience level")
    skills_required: Optional[List[str]] = Field(None, description="Required skills")
    benefits: Optional[str] = Field(None, description="Job benefits")

class JobDescriptionCreate(JobDescriptionBase):
    """Schema for creating a job description"""
    pass

class JobDescriptionUpdate(BaseModel):
    """Schema for updating a job description"""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    company: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, min_length=1)
    requirements: Optional[str] = None
    location: Optional[str] = Field(None, max_length=255)
    salary_range: Optional[str] = Field(None, max_length=100)
    employment_type: Optional[str] = Field(None, max_length=50)
    experience_level: Optional[str] = Field(None, max_length=50)
    skills_required: Optional[List[str]] = None
    benefits: Optional[str] = None
    is_active: Optional[bool] = None

class JobDescriptionResponse(JobDescriptionBase):
    """Schema for job description response"""
    id: int
    created_by: int
    created_at: datetime
    updated_at: datetime
    is_active: bool
    
    @field_validator('skills_required', mode='before')
    @classmethod
    def parse_skills_required(cls, v):
        """Parse skills_required from JSON string to list"""
        if isinstance(v, str):
            try:
                return json.loads(v)
            except (json.JSONDecodeError, TypeError):
                return []
        return v or []
    
    class Config:
        from_attributes = True

class JobDescriptionListResponse(BaseModel):
    """Schema for job description list response"""
    job_descriptions: List[JobDescriptionResponse]
    total_count: int
    page: int
    page_size: int
    total_pages: int

class JobDescriptionSearchRequest(BaseModel):
    """Schema for searching job descriptions"""
    query: Optional[str] = Field(None, description="Search query")
    company: Optional[str] = Field(None, description="Filter by company")
    location: Optional[str] = Field(None, description="Filter by location")
    employment_type: Optional[str] = Field(None, description="Filter by employment type")
    experience_level: Optional[str] = Field(None, description="Filter by experience level")
    is_active: Optional[bool] = Field(None, description="Filter by active status")
    page: int = Field(1, ge=1, description="Page number")
    page_size: int = Field(10, ge=1, le=100, description="Page size")
