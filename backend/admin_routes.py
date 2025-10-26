"""
Admin API routes for user management and activity logs
"""
from fastapi import APIRouter, Depends, HTTPException, status, Request, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import Optional, List
from datetime import datetime, timedelta
import json

from database import get_db
from db_models import User, ActivityLog, UserRole
from auth_schemas import (
    UserResponse, UserCreate, UserUpdate, UserListResponse,
    ActivityLogResponse, ActivityLogListResponse, ActivityLogFilter,
    DashboardStats
)
from auth_utils import get_password_hash, require_admin, get_client_ip
from activity_logger import ActivityLogger

router = APIRouter(prefix="/admin", tags=["Admin"])

# ==================== User Management ====================

@router.get("/users", response_model=UserListResponse)
async def list_users(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    role: Optional[UserRole] = None,
    active: Optional[bool] = None,
    search: Optional[str] = None,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """
    List all users (admin only).
    Supports pagination, filtering by role/active status, and search.
    """
    query = db.query(User)
    
    # Apply filters
    if role:
        query = query.filter(User.role == role)
    if active is not None:
        query = query.filter(User.active == active)
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (User.email.ilike(search_pattern)) |
            (User.full_name.ilike(search_pattern))
        )
    
    # Get total count
    total = query.count()
    
    # Apply pagination
    users = query.order_by(User.created_at.desc()).offset(offset).limit(limit).all()
    
    return {
        "users": users,
        "total": total,
        "limit": limit,
        "offset": offset
    }

@router.get("/users/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get a specific user by ID (admin only)"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user

@router.post("/users", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    user_data: UserCreate,
    request: Request,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Create a new user (admin only)"""
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    new_user = User(
        email=user_data.email,
        password_hash=get_password_hash(user_data.password),
        full_name=user_data.full_name,
        role=user_data.role,
        active=user_data.active
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Log activity
    ip_address = get_client_ip(request)
    ActivityLogger.log_user_create(
        db, current_user, new_user.id, new_user.email, new_user.role.value, ip_address
    )
    
    return new_user

@router.put("/users/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int,
    user_update: UserUpdate,
    request: Request,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Update a user (admin only)"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    changes = {}
    
    if user_update.email and user_update.email != user.email:
        # Check if new email is already taken
        existing = db.query(User).filter(User.email == user_update.email).first()
        if existing and existing.id != user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already in use"
            )
        user.email = user_update.email
        changes["email"] = user_update.email
    
    if user_update.full_name is not None:
        user.full_name = user_update.full_name
        changes["full_name"] = user_update.full_name
    
    if user_update.role is not None:
        user.role = user_update.role
        changes["role"] = user_update.role.value
    
    if user_update.active is not None:
        user.active = user_update.active
        changes["active"] = user_update.active
    
    if user_update.password:
        user.password_hash = get_password_hash(user_update.password)
        changes["password"] = "changed"
    
    db.commit()
    db.refresh(user)
    
    # Log activity
    if changes:
        ip_address = get_client_ip(request)
        ActivityLogger.log_user_update(db, current_user, user_id, changes, ip_address)
    
    return user

@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Delete a user (admin only)"""
    if user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own account"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user_email = user.email
    
    # Log activity before deletion
    ip_address = get_client_ip(request)
    ActivityLogger.log_user_delete(db, current_user, user_id, user_email, ip_address)
    
    # Delete user (cascade will delete activity logs)
    db.delete(user)
    db.commit()
    
    return None

# ==================== Activity Logs ====================

@router.get("/activity", response_model=ActivityLogListResponse)
async def list_activities(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, le=1000),
    user_id: Optional[int] = None,
    action: Optional[str] = None,
    entity_type: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """
    List activity logs (admin only).
    Supports filtering by user, action, entity type, and date range.
    """
    query = db.query(ActivityLog).join(User)
    
    # Apply filters
    if user_id:
        query = query.filter(ActivityLog.user_id == user_id)
    if action:
        query = query.filter(ActivityLog.action == action)
    if entity_type:
        query = query.filter(ActivityLog.entity_type == entity_type)
    if start_date:
        query = query.filter(ActivityLog.timestamp >= start_date)
    if end_date:
        query = query.filter(ActivityLog.timestamp <= end_date)
    
    # Get total count
    total = query.count()
    
    # Calculate offset from page and page_size
    offset = (page - 1) * page_size
    
    # Apply pagination and order
    activities = query.order_by(ActivityLog.timestamp.desc()).offset(offset).limit(page_size).all()
    
    # Format response with user info
    activities_with_user = []
    for activity in activities:
        activity_dict = {
            "id": activity.id,
            "user_id": activity.user_id,
            "action": activity.action,
            "entity_type": activity.entity_type,
            "entity_id": activity.entity_id,
            "timestamp": activity.timestamp,
            "metadata_json": activity.metadata_json,
            "ip_address": activity.ip_address,
            "user_agent": activity.user_agent,
            "user_email": activity.user.email if activity.user else None,
            "user_name": activity.user.full_name if activity.user else None
        }
        activities_with_user.append(ActivityLogResponse(**activity_dict))
    
    return {
        "activity_logs": activities_with_user,
        "total_count": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size
    }

@router.get("/activity/{activity_id}", response_model=ActivityLogResponse)
async def get_activity(
    activity_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get a specific activity log by ID (admin only)"""
    activity = db.query(ActivityLog).filter(ActivityLog.id == activity_id).first()
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Activity log not found"
        )
    
    return ActivityLogResponse(
        id=activity.id,
        user_id=activity.user_id,
        action=activity.action,
        entity_type=activity.entity_type,
        entity_id=activity.entity_id,
        timestamp=activity.timestamp,
        metadata=activity.metadata,
        ip_address=activity.ip_address,
        user_agent=activity.user_agent,
        user_email=activity.user.email if activity.user else None,
        user_name=activity.user.full_name if activity.user else None
    )

# ==================== Dashboard Stats ====================

@router.get("/stats", response_model=DashboardStats)
async def get_admin_stats(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """
    Get admin dashboard statistics (admin only).
    Includes user counts, activity counts, and recent activities.
    """
    # User statistics
    total_users = db.query(User).count()
    active_users = db.query(User).filter(User.active == True).count()
    
    # Users by role
    users_by_role = {}
    for role in UserRole:
        count = db.query(User).filter(User.role == role).count()
        users_by_role[role.value] = count
    
    # Activity statistics
    total_activities = db.query(ActivityLog).count()
    
    # Activities today
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    activities_today = db.query(ActivityLog).filter(
        ActivityLog.timestamp >= today_start
    ).count()
    
    # Recent activities (last 10)
    recent_activities_query = db.query(ActivityLog).join(User).order_by(
        ActivityLog.timestamp.desc()
    ).limit(10).all()
    
    recent_activities = []
    for activity in recent_activities_query:
        activity_dict = {
            "id": activity.id,
            "user_id": activity.user_id,
            "action": activity.action,
            "entity_type": activity.entity_type,
            "entity_id": activity.entity_id,
            "timestamp": activity.timestamp,
            "metadata_json": activity.metadata_json,
            "ip_address": activity.ip_address,
            "user_agent": activity.user_agent,
            "user_email": activity.user.email if activity.user else None,
            "user_name": activity.user.full_name if activity.user else None
        }
        recent_activities.append(ActivityLogResponse(**activity_dict))
    
    return {
        "total_users": total_users,
        "active_users": active_users,
        "total_activities": total_activities,
        "activities_today": activities_today,
        "users_by_role": users_by_role,
        "recent_activities": recent_activities
    }

