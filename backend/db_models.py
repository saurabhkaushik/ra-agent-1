"""
SQLAlchemy database models for users and activity logs
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Enum, Float
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from database import Base

class UserRole(str, enum.Enum):
    """User role enumeration"""
    RECRUITER = "recruiter"
    MANAGER = "manager"
    ADMIN = "admin"

class User(Base):
    """User model for authentication and authorization"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.RECRUITER, nullable=False)
    active = Column(Boolean, default=True, nullable=False)
    full_name = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    activities = relationship("ActivityLog", back_populates="user", cascade="all, delete-orphan")
    job_descriptions = relationship("JobDescription", back_populates="user", cascade="all, delete-orphan")
    assessment_reports = relationship("AssessmentReport", back_populates="user", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<User(id={self.id}, email='{self.email}', role='{self.role}')>"

class ActivityLog(Base):
    """Activity log model for tracking user actions"""
    __tablename__ = "activity_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    action = Column(String(100), nullable=False, index=True)  # e.g., "login", "job_match", "create_candidate"
    entity_type = Column(String(50), nullable=True, index=True)  # e.g., "candidate", "job", "user"
    entity_id = Column(String(100), nullable=True, index=True)  # ID of the entity
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    metadata_json = Column(Text, nullable=True)  # JSON string for additional data
    ip_address = Column(String(45), nullable=True)  # Support IPv6
    user_agent = Column(String(255), nullable=True)
    
    # Relationship to user
    user = relationship("User", back_populates="activities")
    
    def __repr__(self):
        return f"<ActivityLog(id={self.id}, user_id={self.user_id}, action='{self.action}', timestamp={self.timestamp})>"

class JobDescription(Base):
    """Job Description model for managing job postings"""
    __tablename__ = "job_descriptions"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    company = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    requirements = Column(Text, nullable=True)
    location = Column(String(255), nullable=True)
    salary_range = Column(String(100), nullable=True)
    employment_type = Column(String(50), nullable=True)  # Full-time, Part-time, Contract, etc.
    experience_level = Column(String(50), nullable=True)  # Entry, Mid, Senior, etc.
    skills_required = Column(Text, nullable=True)  # JSON string of skills
    benefits = Column(Text, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationship to user
    user = relationship("User", back_populates="job_descriptions")
    
    def __repr__(self):
        return f"<JobDescription(id={self.id}, title='{self.title}', company='{self.company}')>"

class AssessmentReport(Base):
    """Assessment Report model for storing candidate assessment evaluations"""
    __tablename__ = "assessment_reports"
    
    id = Column(Integer, primary_key=True, index=True)
    candidate_name = Column(String(255), nullable=False)
    candidate_id = Column(String(100), nullable=True, index=True)  # Reference to candidate in vector store
    job_title = Column(String(255), nullable=False)
    job_description = Column(Text, nullable=False)
    
    # Assessment scores and evaluation
    average_score = Column(String(10), nullable=False)  # e.g., "8.5"
    total_score = Column(String(10), nullable=False)    # e.g., "42.5"
    hiring_recommendation = Column(String(50), nullable=False)  # Strongly Recommend, Recommend, etc.
    
    # Detailed evaluation data (stored as JSON)
    question_scores = Column(Text, nullable=False)  # JSON string of question scores
    questions_and_answers = Column(Text, nullable=True)  # Plain text of questions and answers
    overall_assessment = Column(Text, nullable=False)
    strengths = Column(Text, nullable=True)  # JSON string of strengths array
    areas_for_improvement = Column(Text, nullable=True)  # JSON string of improvement areas
    recommendations = Column(Text, nullable=True)  # JSON string of recommendations
    
    # Metadata
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationship to user
    user = relationship("User", back_populates="assessment_reports")
    
    def __repr__(self):
        return f"<AssessmentReport(id={self.id}, candidate='{self.candidate_name}', job='{self.job_title}')>"

