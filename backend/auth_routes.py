"""
Authentication API routes
"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import timedelta

from database import get_db
from db_models import User, UserRole
from auth_schemas import (
    UserRegister, UserLogin, Token, UserMe, UserResponse,
    UserCreate, UserUpdate, UserListResponse
)
from auth_utils import (
    get_password_hash, authenticate_user, create_access_token,
    get_current_user, require_admin, ACCESS_TOKEN_EXPIRE_MINUTES,
    get_client_ip, get_user_agent
)
from activity_logger import ActivityLogger

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserRegister,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Register a new user.
    By default, new users are created with 'recruiter' role.
    """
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
        role=user_data.role if user_data.role else UserRole.RECRUITER,
        active=True
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Log registration activity
    ip_address = get_client_ip(request)
    user_agent = get_user_agent(request)
    ActivityLogger.log_activity(
        db=db,
        user_id=new_user.id,
        action="register",
        metadata={"email": new_user.email, "role": new_user.role.value},
        ip_address=ip_address,
        user_agent=user_agent
    )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": new_user.email, "role": new_user.role.value},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login", response_model=Token)
async def login(
    credentials: UserLogin,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Login with email and password.
    Returns JWT access token.
    """
    user = authenticate_user(db, credentials.email, credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )
    
    # Log login activity
    ip_address = get_client_ip(request)
    user_agent = get_user_agent(request)
    ActivityLogger.log_login(db, user, ip_address, user_agent)
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email, "role": user.role.value},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/logout")
async def logout(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Logout current user.
    Note: JWT tokens are stateless, so this just logs the activity.
    Client should discard the token.
    """
    ip_address = get_client_ip(request)
    user_agent = get_user_agent(request)
    ActivityLogger.log_logout(db, current_user, ip_address, user_agent)
    
    return {"message": "Successfully logged out"}

@router.get("/me", response_model=UserMe)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """
    Get current authenticated user information.
    """
    return current_user

@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_update: UserUpdate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update current user's profile.
    Users can update their own email, full_name, and password.
    Role and active status can only be changed by admin.
    """
    changes = {}
    
    if user_update.email and user_update.email != current_user.email:
        # Check if new email is already taken
        existing = db.query(User).filter(User.email == user_update.email).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already in use"
            )
        current_user.email = user_update.email
        changes["email"] = user_update.email
    
    if user_update.full_name is not None:
        current_user.full_name = user_update.full_name
        changes["full_name"] = user_update.full_name
    
    if user_update.password:
        current_user.password_hash = get_password_hash(user_update.password)
        changes["password"] = "changed"
    
    db.commit()
    db.refresh(current_user)
    
    # Log update activity
    if changes:
        ip_address = get_client_ip(request)
        ActivityLogger.log_activity(
            db=db,
            user_id=current_user.id,
            action="update_profile",
            entity_type="user",
            entity_id=str(current_user.id),
            metadata={"changes": changes},
            ip_address=ip_address
        )
    
    return current_user

