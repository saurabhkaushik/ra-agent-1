"""
Pydantic schemas for authentication and user management
"""
from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from datetime import datetime
from db_models import UserRole

# ==================== Auth Schemas ====================

class UserRegister(BaseModel):
    """Schema for user registration"""
    email: EmailStr
    password: str = Field(..., min_length=8, description="Password must be at least 8 characters")
    full_name: Optional[str] = None
    role: Optional[UserRole] = UserRole.RECRUITER
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        return v

class UserLogin(BaseModel):
    """Schema for user login"""
    email: EmailStr
    password: str

class Token(BaseModel):
    """Schema for JWT token response"""
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    """Schema for token payload data"""
    email: Optional[str] = None

# ==================== User Schemas ====================

class UserBase(BaseModel):
    """Base user schema"""
    email: EmailStr
    full_name: Optional[str] = None
    role: UserRole
    active: bool = True

class UserCreate(UserBase):
    """Schema for creating a new user (admin only)"""
    password: str = Field(..., min_length=8)

class UserUpdate(BaseModel):
    """Schema for updating a user"""
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    role: Optional[UserRole] = None
    active: Optional[bool] = None
    password: Optional[str] = Field(None, min_length=8)

class UserResponse(UserBase):
    """Schema for user response (without password)"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True  # Pydantic v2 (was orm_mode in v1)

class UserMe(UserResponse):
    """Schema for current user info"""
    pass

# ==================== Activity Log Schemas ====================

class ActivityLogBase(BaseModel):
    """Base activity log schema"""
    action: str
    entity_type: Optional[str] = None
    entity_id: Optional[str] = None
    metadata_json: Optional[str] = None  # JSON string
    ip_address: Optional[str] = None

class ActivityLogResponse(ActivityLogBase):
    """Schema for activity log response"""
    id: int
    user_id: int
    timestamp: datetime
    user_agent: Optional[str] = None
    
    # Include user info
    user_email: Optional[str] = None
    user_name: Optional[str] = None
    
    class Config:
        from_attributes = True

class ActivityLogFilter(BaseModel):
    """Schema for filtering activity logs"""
    user_id: Optional[int] = None
    action: Optional[str] = None
    entity_type: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    limit: int = Field(default=100, le=1000)
    offset: int = Field(default=0, ge=0)

# ==================== Admin Schemas ====================

class UserListResponse(BaseModel):
    """Schema for paginated user list"""
    users: List[UserResponse]
    total: int
    limit: int
    offset: int

class ActivityLogListResponse(BaseModel):
    """Schema for paginated activity log list"""
    activity_logs: List[ActivityLogResponse]
    total_count: int
    page: int
    page_size: int
    total_pages: int

class DashboardStats(BaseModel):
    """Schema for admin dashboard statistics"""
    total_users: int
    active_users: int
    total_activities: int
    activities_today: int
    users_by_role: dict
    recent_activities: List[ActivityLogResponse]

