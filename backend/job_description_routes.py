"""
API routes for Job Description management
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from typing import List, Optional
import json
from datetime import datetime

from database import get_db
from db_models import JobDescription, User
from job_description_schemas import (
    JobDescriptionCreate,
    JobDescriptionUpdate,
    JobDescriptionResponse,
    JobDescriptionListResponse,
    JobDescriptionSearchRequest
)
from auth_utils import get_current_active_user
from activity_logger import ActivityLogger

router = APIRouter(prefix="/api/job-descriptions", tags=["job-descriptions"])

@router.post("", response_model=JobDescriptionResponse)
async def create_job_description(
    job_description: JobDescriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new job description"""
    try:
        # Convert skills_required to JSON string if provided
        skills_json = None
        if job_description.skills_required:
            skills_json = json.dumps(job_description.skills_required)
        
        # Create job description
        db_job_description = JobDescription(
            title=job_description.title,
            company=job_description.company,
            description=job_description.description,
            requirements=job_description.requirements,
            location=job_description.location,
            salary_range=job_description.salary_range,
            employment_type=job_description.employment_type,
            experience_level=job_description.experience_level,
            skills_required=skills_json,
            benefits=job_description.benefits,
            created_by=current_user.id
        )
        
        db.add(db_job_description)
        db.commit()
        db.refresh(db_job_description)
        
        # Log activity
        try:
            ActivityLogger.log_activity(
                db=db,
                user_id=current_user.id,
                action="create_job_description",
                entity_type="job_description",
                entity_id=str(db_job_description.id),
                metadata={
                    "title": job_description.title,
                    "company": job_description.company
                },
                ip_address="127.0.0.1"
            )
        except Exception as log_error:
            print(f"Failed to log activity: {log_error}")
        
        return db_job_description
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error creating job description: {str(e)}")

@router.get("", response_model=JobDescriptionListResponse)
async def list_job_descriptions(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Page size"),
    search: Optional[str] = Query(None, description="Search query"),
    company: Optional[str] = Query(None, description="Filter by company"),
    location: Optional[str] = Query(None, description="Filter by location"),
    employment_type: Optional[str] = Query(None, description="Filter by employment type"),
    experience_level: Optional[str] = Query(None, description="Filter by experience level"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List job descriptions with filtering and pagination"""
    try:
        # Build query
        query = db.query(JobDescription)
        
        # Apply filters
        if search:
            search_filter = or_(
                JobDescription.title.ilike(f"%{search}%"),
                JobDescription.description.ilike(f"%{search}%"),
                JobDescription.company.ilike(f"%{search}%")
            )
            query = query.filter(search_filter)
        
        if company:
            query = query.filter(JobDescription.company.ilike(f"%{company}%"))
        
        if location:
            query = query.filter(JobDescription.location.ilike(f"%{location}%"))
        
        if employment_type:
            query = query.filter(JobDescription.employment_type == employment_type)
        
        if experience_level:
            query = query.filter(JobDescription.experience_level == experience_level)
        
        if is_active is not None:
            query = query.filter(JobDescription.is_active == is_active)
        
        # Get total count
        total_count = query.count()
        
        # Apply pagination
        offset = (page - 1) * page_size
        job_descriptions = query.order_by(JobDescription.created_at.desc()).offset(offset).limit(page_size).all()
        
        # Calculate total pages
        total_pages = (total_count + page_size - 1) // page_size
        
        return JobDescriptionListResponse(
            job_descriptions=job_descriptions,
            total_count=total_count,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing job descriptions: {str(e)}")

@router.get("/{job_description_id}", response_model=JobDescriptionResponse)
async def get_job_description(
    job_description_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific job description by ID"""
    try:
        job_description = db.query(JobDescription).filter(
            JobDescription.id == job_description_id
        ).first()
        
        if not job_description:
            raise HTTPException(status_code=404, detail="Job description not found")
        
        return job_description
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting job description: {str(e)}")

@router.put("/{job_description_id}", response_model=JobDescriptionResponse)
async def update_job_description(
    job_description_id: int,
    job_description_update: JobDescriptionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update a job description"""
    try:
        # Get existing job description
        db_job_description = db.query(JobDescription).filter(
            JobDescription.id == job_description_id
        ).first()
        
        if not db_job_description:
            raise HTTPException(status_code=404, detail="Job description not found")
        
        # Update fields
        update_data = job_description_update.dict(exclude_unset=True)
        
        # Handle skills_required conversion
        if "skills_required" in update_data and update_data["skills_required"] is not None:
            update_data["skills_required"] = json.dumps(update_data["skills_required"])
        
        for field, value in update_data.items():
            setattr(db_job_description, field, value)
        
        db_job_description.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(db_job_description)
        
        # Log activity
        try:
            ActivityLogger.log_activity(
                db=db,
                user_id=current_user.id,
                action="update_job_description",
                entity_type="job_description",
                entity_id=str(job_description_id),
                metadata={
                    "title": db_job_description.title,
                    "company": db_job_description.company
                },
                ip_address="127.0.0.1"
            )
        except Exception as log_error:
            print(f"Failed to log activity: {log_error}")
        
        return db_job_description
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error updating job description: {str(e)}")

@router.delete("/{job_description_id}")
async def delete_job_description(
    job_description_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete a job description"""
    try:
        # Get existing job description
        db_job_description = db.query(JobDescription).filter(
            JobDescription.id == job_description_id
        ).first()
        
        if not db_job_description:
            raise HTTPException(status_code=404, detail="Job description not found")
        
        # Log activity before deletion
        try:
            ActivityLogger.log_activity(
                db=db,
                user_id=current_user.id,
                action="delete_job_description",
                entity_type="job_description",
                entity_id=str(job_description_id),
                metadata={
                    "title": db_job_description.title,
                    "company": db_job_description.company
                },
                ip_address="127.0.0.1"
            )
        except Exception as log_error:
            print(f"Failed to log activity: {log_error}")
        
        # Delete job description
        db.delete(db_job_description)
        db.commit()
        
        return {"message": "Job description deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error deleting job description: {str(e)}")

@router.post("/{job_description_id}/toggle-active")
async def toggle_job_description_active(
    job_description_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Toggle the active status of a job description"""
    try:
        # Get existing job description
        db_job_description = db.query(JobDescription).filter(
            JobDescription.id == job_description_id
        ).first()
        
        if not db_job_description:
            raise HTTPException(status_code=404, detail="Job description not found")
        
        # Toggle active status
        db_job_description.is_active = not db_job_description.is_active
        db_job_description.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(db_job_description)
        
        # Log activity
        try:
            ActivityLogger.log_activity(
                db=db,
                user_id=current_user.id,
                action="toggle_job_description_active",
                entity_type="job_description",
                entity_id=str(job_description_id),
                metadata={
                    "title": db_job_description.title,
                    "company": db_job_description.company,
                    "is_active": db_job_description.is_active
                },
                ip_address="127.0.0.1"
            )
        except Exception as log_error:
            print(f"Failed to log activity: {log_error}")
        
        return {
            "message": f"Job description {'activated' if db_job_description.is_active else 'deactivated'} successfully",
            "is_active": db_job_description.is_active
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error toggling job description status: {str(e)}")
