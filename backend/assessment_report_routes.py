"""
FastAPI routes for Assessment Report CRUD operations
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc
from typing import List, Optional
import json
from datetime import datetime

from database import get_db
from auth_utils import get_current_active_user
from db_models import AssessmentReport, User
from assessment_report_schemas import (
    AssessmentReportCreate,
    AssessmentReportUpdate,
    AssessmentReportResponse,
    AssessmentReportListResponse,
    AssessmentReportSearchParams
)

router = APIRouter(prefix="/api/assessment-reports", tags=["assessment-reports"])

@router.post("", response_model=AssessmentReportResponse)
async def create_assessment_report(
    report_data: AssessmentReportCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new assessment report"""
    try:
        # Convert question_scores to JSON string
        question_scores_json = json.dumps([score.dict() for score in report_data.question_scores])
        
        # Convert lists to JSON strings
        strengths_json = json.dumps(report_data.strengths) if report_data.strengths else None
        areas_json = json.dumps(report_data.areas_for_improvement) if report_data.areas_for_improvement else None
        recommendations_json = json.dumps(report_data.recommendations) if report_data.recommendations else None
        
        # Format questions and answers as plain text
        questions_and_answers_text = ""
        if report_data.question_scores:
            for i, qa in enumerate(report_data.question_scores, 1):
                questions_and_answers_text += f"Q{i}. {qa.question}\n"
                questions_and_answers_text += f"A{i}. {qa.answer}\n\n"
        
        # Create new assessment report
        db_report = AssessmentReport(
            candidate_name=report_data.candidate_name,
            candidate_id=report_data.candidate_id,
            job_title=report_data.job_title,
            job_description=report_data.job_description,
            average_score=report_data.average_score,
            total_score=report_data.total_score,
            hiring_recommendation=report_data.hiring_recommendation,
            question_scores=question_scores_json,
            questions_and_answers=questions_and_answers_text,
            overall_assessment=report_data.overall_assessment,
            strengths=strengths_json,
            areas_for_improvement=areas_json,
            recommendations=recommendations_json,
            created_by=current_user.id
        )
        
        db.add(db_report)
        db.commit()
        db.refresh(db_report)
        
        # Convert SQLAlchemy model to dictionary
        report_dict = {
            "id": db_report.id,
            "candidate_name": db_report.candidate_name,
            "candidate_id": db_report.candidate_id,
            "job_title": db_report.job_title,
            "job_description": db_report.job_description,
            "average_score": db_report.average_score,
            "total_score": db_report.total_score,
            "hiring_recommendation": db_report.hiring_recommendation,
            "question_scores": db_report.question_scores,
            "questions_and_answers": db_report.questions_and_answers,
            "overall_assessment": db_report.overall_assessment,
            "strengths": db_report.strengths,
            "areas_for_improvement": db_report.areas_for_improvement,
            "recommendations": db_report.recommendations,
            "created_by": db_report.created_by,
            "created_at": db_report.created_at,
            "updated_at": db_report.updated_at,
            "is_active": db_report.is_active
        }
        
        return report_dict
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to create assessment report: {str(e)}")

@router.get("", response_model=AssessmentReportListResponse)
async def get_assessment_reports(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    candidate_name: Optional[str] = Query(None),
    job_title: Optional[str] = Query(None),
    hiring_recommendation: Optional[str] = Query(None),
    min_score: Optional[float] = Query(None),
    max_score: Optional[float] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get paginated list of assessment reports with optional filtering"""
    try:
        # Build query with filters
        query = db.query(AssessmentReport).filter(AssessmentReport.is_active == True)
        
        # Apply filters
        if candidate_name:
            query = query.filter(AssessmentReport.candidate_name.ilike(f"%{candidate_name}%"))
        if job_title:
            query = query.filter(AssessmentReport.job_title.ilike(f"%{job_title}%"))
        if hiring_recommendation:
            query = query.filter(AssessmentReport.hiring_recommendation == hiring_recommendation)
        if min_score is not None:
            query = query.filter(AssessmentReport.average_score.cast(float) >= min_score)
        if max_score is not None:
            query = query.filter(AssessmentReport.average_score.cast(float) <= max_score)
        
        # Get total count
        total = query.count()
        
        # Apply pagination
        offset = (page - 1) * size
        reports = query.order_by(desc(AssessmentReport.created_at)).offset(offset).limit(size).all()
        
        # Calculate total pages
        total_pages = (total + size - 1) // size
        
        # Convert SQLAlchemy models to dictionaries
        reports_data = []
        for report in reports:
            report_dict = {
                "id": report.id,
                "candidate_name": report.candidate_name,
                "candidate_id": report.candidate_id,
                "job_title": report.job_title,
                "job_description": report.job_description,
                "average_score": report.average_score,
                "total_score": report.total_score,
                "hiring_recommendation": report.hiring_recommendation,
                "question_scores": report.question_scores,
                "questions_and_answers": report.questions_and_answers,
                "overall_assessment": report.overall_assessment,
                "strengths": report.strengths,
                "areas_for_improvement": report.areas_for_improvement,
                "recommendations": report.recommendations,
                "created_by": report.created_by,
                "created_at": report.created_at,
                "updated_at": report.updated_at,
                "is_active": report.is_active
            }
            reports_data.append(report_dict)
        
        return AssessmentReportListResponse(
            reports=reports_data,
            total=total,
            page=page,
            size=size,
            total_pages=total_pages
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch assessment reports: {str(e)}")

@router.get("/{report_id}", response_model=AssessmentReportResponse)
async def get_assessment_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific assessment report by ID"""
    try:
        report = db.query(AssessmentReport).filter(
            AssessmentReport.id == report_id,
            AssessmentReport.is_active == True
        ).first()
        
        if not report:
            raise HTTPException(status_code=404, detail="Assessment report not found")
        
        # Convert SQLAlchemy model to dictionary
        report_dict = {
            "id": report.id,
            "candidate_name": report.candidate_name,
            "candidate_id": report.candidate_id,
            "job_title": report.job_title,
            "job_description": report.job_description,
            "average_score": report.average_score,
            "total_score": report.total_score,
            "hiring_recommendation": report.hiring_recommendation,
            "question_scores": report.question_scores,
            "overall_assessment": report.overall_assessment,
            "strengths": report.strengths,
            "areas_for_improvement": report.areas_for_improvement,
            "recommendations": report.recommendations,
            "created_by": report.created_by,
            "created_at": report.created_at,
            "updated_at": report.updated_at,
            "is_active": report.is_active
        }
        
        return report_dict
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch assessment report: {str(e)}")

@router.put("/{report_id}", response_model=AssessmentReportResponse)
async def update_assessment_report(
    report_id: int,
    report_data: AssessmentReportUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update an existing assessment report"""
    try:
        # Find the report
        report = db.query(AssessmentReport).filter(
            AssessmentReport.id == report_id,
            AssessmentReport.is_active == True
        ).first()
        
        if not report:
            raise HTTPException(status_code=404, detail="Assessment report not found")
        
        # Update fields if provided
        update_data = report_data.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            if field == "question_scores" and value is not None:
                setattr(report, field, json.dumps([score.dict() for score in value]))
            elif field in ["strengths", "areas_for_improvement", "recommendations"] and value is not None:
                setattr(report, field, json.dumps(value))
            elif value is not None:
                setattr(report, field, value)
        
        report.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(report)
        
        # Convert SQLAlchemy model to dictionary
        report_dict = {
            "id": report.id,
            "candidate_name": report.candidate_name,
            "candidate_id": report.candidate_id,
            "job_title": report.job_title,
            "job_description": report.job_description,
            "average_score": report.average_score,
            "total_score": report.total_score,
            "hiring_recommendation": report.hiring_recommendation,
            "question_scores": report.question_scores,
            "overall_assessment": report.overall_assessment,
            "strengths": report.strengths,
            "areas_for_improvement": report.areas_for_improvement,
            "recommendations": report.recommendations,
            "created_by": report.created_by,
            "created_at": report.created_at,
            "updated_at": report.updated_at,
            "is_active": report.is_active
        }
        
        return report_dict
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to update assessment report: {str(e)}")

@router.delete("/{report_id}")
async def delete_assessment_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Soft delete an assessment report"""
    try:
        report = db.query(AssessmentReport).filter(
            AssessmentReport.id == report_id,
            AssessmentReport.is_active == True
        ).first()
        
        if not report:
            raise HTTPException(status_code=404, detail="Assessment report not found")
        
        # Soft delete
        report.is_active = False
        report.updated_at = datetime.utcnow()
        
        db.commit()
        
        return {"message": "Assessment report deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to delete assessment report: {str(e)}")

@router.get("/candidate/{candidate_id}", response_model=List[AssessmentReportResponse])
async def get_reports_by_candidate(
    candidate_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get all assessment reports for a specific candidate"""
    try:
        reports = db.query(AssessmentReport).filter(
            AssessmentReport.candidate_id == candidate_id,
            AssessmentReport.is_active == True
        ).order_by(desc(AssessmentReport.created_at)).all()
        
        # Convert SQLAlchemy models to dictionaries
        reports_data = []
        for report in reports:
            report_dict = {
                "id": report.id,
                "candidate_name": report.candidate_name,
                "candidate_id": report.candidate_id,
                "job_title": report.job_title,
                "job_description": report.job_description,
                "average_score": report.average_score,
                "total_score": report.total_score,
                "hiring_recommendation": report.hiring_recommendation,
                "question_scores": report.question_scores,
                "questions_and_answers": report.questions_and_answers,
                "overall_assessment": report.overall_assessment,
                "strengths": report.strengths,
                "areas_for_improvement": report.areas_for_improvement,
                "recommendations": report.recommendations,
                "created_by": report.created_by,
                "created_at": report.created_at,
                "updated_at": report.updated_at,
                "is_active": report.is_active
            }
            reports_data.append(report_dict)
        
        return reports_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch candidate reports: {str(e)}")

@router.get("/stats/summary")
async def get_assessment_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get assessment statistics summary"""
    try:
        total_reports = db.query(AssessmentReport).filter(AssessmentReport.is_active == True).count()
        
        # Get hiring recommendation distribution
        recommendations = db.query(AssessmentReport.hiring_recommendation).filter(
            AssessmentReport.is_active == True
        ).all()
        
        rec_counts = {}
        for rec in recommendations:
            rec_counts[rec[0]] = rec_counts.get(rec[0], 0) + 1
        
        # Get average scores by recommendation
        avg_scores = {}
        for rec in rec_counts.keys():
            scores = db.query(AssessmentReport.average_score).filter(
                AssessmentReport.hiring_recommendation == rec,
                AssessmentReport.is_active == True
            ).all()
            
            if scores:
                numeric_scores = [float(score[0]) for score in scores if score[0]]
                if numeric_scores:
                    avg_scores[rec] = sum(numeric_scores) / len(numeric_scores)
        
        return {
            "total_reports": total_reports,
            "recommendation_distribution": rec_counts,
            "average_scores_by_recommendation": avg_scores
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch assessment stats: {str(e)}")
