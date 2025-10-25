from fastapi import FastAPI, HTTPException, Depends, Request, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse, FileResponse
from starlette.middleware.sessions import SessionMiddleware
from contextlib import asynccontextmanager
from sqlalchemy.orm import Session
from typing import List
import os
import json
from dotenv import load_dotenv
import httpx
import uuid
import shutil
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Suppress ChromaDB telemetry warnings
import suppress_telemetry

from models import (
    JobMatchRequest, 
    MatchResponse, 
    ExplanationResponse, 
    CandidateUpload, 
    ScreeningQuestionsRequest, 
    ScreeningQuestionsResponse,
    AssessmentEvaluationRequest,
    AssessmentEvaluationResponse,
    ChatRequest,
    ChatResponse
)
from embeddings import generate_embedding
from vector_store import query_similar_candidates, get_candidate_by_id, store_candidate_embeddings, get_collection_count
from ranker import calculate_relevance_score
from explainer import generate_explanation
from screening import generate_screening_questions
from assessment import evaluate_assessment
from rag_chat import chat_with_profiles
from mock_data import initialize_vector_store
from database import get_db
from db_models import User
from auth import (
    create_access_token, 
    get_current_user, 
    store_user, 
    get_user_by_email,
    FRONTEND_URL
)
from recruitment_portals import portal_manager, ProfileResult
from auth_utils import get_current_active_user
from pdf_processor import extract_text_from_pdf, create_pdf_from_text, validate_pdf
from url_scraper import scrape_profile_smart, validate_url
from resume_parser import (
    parse_resume_with_ai, 
    parse_linkedin_profile, 
    parse_github_profile,
    validate_parsed_data,
    create_searchable_text
)

# Load environment variables
load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Initializing database...")
    from database import Base, engine
    Base.metadata.create_all(bind=engine)
    print("Database initialized successfully!")
    
    print("Initializing vector store with mock data...")
    await initialize_vector_store()
    print("Vector store initialized successfully!")
    yield
    # Shutdown
    print("Shutting down...")

app = FastAPI(
    title="Recruitment Agent",
    description="LLM-powered semantic matching system for job descriptions and candidate profiles",
    version="1.0.0",
    lifespan=lifespan
)

# Initialize OAuth with the app instance
from authlib.integrations.starlette_client import OAuth
oauth = OAuth()

# Configure Google OAuth
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")

if GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET:
    oauth.register(
        name='google',
        client_id=GOOGLE_CLIENT_ID,
        client_secret=GOOGLE_CLIENT_SECRET,
        server_metadata_url='https://accounts.google.com/.well-known/openid-configuration',
        client_kwargs={
            'scope': 'openid email profile'
        }
    )

# Configure LinkedIn OAuth
LINKEDIN_CLIENT_ID = os.getenv("LINKEDIN_CLIENT_ID")
LINKEDIN_CLIENT_SECRET = os.getenv("LINKEDIN_CLIENT_SECRET")

if LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET:
    oauth.register(
        name='linkedin',
        client_id=LINKEDIN_CLIENT_ID,
        client_secret=LINKEDIN_CLIENT_SECRET,
        authorize_url='https://www.linkedin.com/oauth/v2/authorization',
        authorize_params=None,
        access_token_url='https://www.linkedin.com/oauth/v2/accessToken',
        access_token_params=None,
        refresh_token_url=None,
        client_kwargs={
            'scope': 'openid profile email',
            'token_endpoint_auth_method': 'client_secret_post',
        }
    )

# Add session middleware (required for OAuth)
app.add_middleware(
    SessionMiddleware,
    secret_key=os.getenv("SECRET_KEY", "your-secret-key-change-this-in-production-" + os.urandom(24).hex())
)

# Enable CORS for frontend
# Get frontend URL from environment or use localhost for development
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
allowed_origins = [
    "http://localhost:3000",
    "http://localhost:5173",
]
# Add production frontend URL if it's set and different from localhost
if frontend_url and not frontend_url.startswith("http://localhost"):
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============= Include Auth & Admin Routers =============
from auth_routes import router as auth_router
from admin_routes import router as admin_router
from job_description_routes import router as job_description_router
from assessment_report_routes import router as assessment_report_router

app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(job_description_router)
app.include_router(assessment_report_router)

# ============= Authentication Endpoints (OAuth) =============

@app.get("/auth/login/google")
async def login_google(request: Request):
    """Initiate Google OAuth login"""
    redirect_uri = request.url_for('auth_google_callback')
    return await oauth.google.authorize_redirect(request, redirect_uri)


@app.get("/auth/callback/google")
async def auth_google_callback(request: Request, db: Session = Depends(get_db)):
    """Handle Google OAuth callback"""
    try:
        from database import get_db
        from db_models import User, UserRole
        from auth_utils import create_access_token as create_jwt_token, get_password_hash
        from activity_logger import ActivityLogger
        
        token = await oauth.google.authorize_access_token(request)
        user_info = token.get('userinfo')
        
        if not user_info:
            raise HTTPException(status_code=400, detail="Failed to get user info from Google")
        
        email = user_info.get('email')
        name = user_info.get('name')
        picture = user_info.get('picture')
        
        # Check if user exists in SQL database
        user = db.query(User).filter(User.email == email).first()
        
        if not user:
            # Create new user with OAuth
            import secrets
            user = User(
                email=email,
                password_hash=get_password_hash(secrets.token_urlsafe(32)),  # Random password for OAuth users
                full_name=name,
                role=UserRole.RECRUITER,
                active=True
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        
        # Log login activity
        ip_address = request.client.host if request.client else "unknown"
        user_agent = request.headers.get("User-Agent", "unknown")
        ActivityLogger.log_login(db, user, ip_address, user_agent)
        
        # Create JWT token
        access_token = create_jwt_token(data={"sub": email, "role": user.role.value})
        
        # Redirect to frontend with token
        return RedirectResponse(
            url=f"{FRONTEND_URL}/auth/callback?token={access_token}&provider=google"
        )
        
    except Exception as e:
        print(f"Google OAuth error: {e}")
        import traceback
        traceback.print_exc()
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=google_auth_failed")


@app.get("/auth/login/linkedin")
async def login_linkedin(request: Request):
    """Initiate LinkedIn OAuth login"""
    redirect_uri = request.url_for('auth_linkedin_callback')
    return await oauth.linkedin.authorize_redirect(request, redirect_uri)


@app.get("/auth/callback/linkedin")
async def auth_linkedin_callback(request: Request, db: Session = Depends(get_db)):
    """Handle LinkedIn OAuth callback"""
    try:
        from database import get_db
        from db_models import User, UserRole
        from auth_utils import create_access_token as create_jwt_token, get_password_hash
        from activity_logger import ActivityLogger
        
        # Manually handle token exchange to avoid OIDC validation
        code = request.query_params.get('code')
        if not code:
            raise HTTPException(status_code=400, detail="No authorization code provided")
        
        # Exchange code for access token
        async with httpx.AsyncClient() as client:
            token_response = await client.post(
                'https://www.linkedin.com/oauth/v2/accessToken',
                data={
                    'grant_type': 'authorization_code',
                    'code': code,
                    'redirect_uri': str(request.url_for('auth_linkedin_callback')),
                    'client_id': os.getenv('LINKEDIN_CLIENT_ID'),
                    'client_secret': os.getenv('LINKEDIN_CLIENT_SECRET'),
                }
            )
            token_response.raise_for_status()
            token_data = token_response.json()
            access_token_linkedin = token_data.get('access_token')
            
            if not access_token_linkedin:
                raise HTTPException(status_code=400, detail="Failed to get access token from LinkedIn")
            
            # Get user info from LinkedIn API
            profile_response = await client.get(
                'https://api.linkedin.com/v2/userinfo',
                headers={'Authorization': f'Bearer {access_token_linkedin}'}
            )
            profile_response.raise_for_status()
            user_info = profile_response.json()
        
        email = user_info.get('email')
        name = user_info.get('name')
        picture = user_info.get('picture')
        
        if not email:
            raise HTTPException(status_code=400, detail="Failed to get email from LinkedIn")
        
        # Check if user exists in SQL database
        user = db.query(User).filter(User.email == email).first()
        
        if not user:
            # Create new user with OAuth
            import secrets
            user = User(
                email=email,
                password_hash=get_password_hash(secrets.token_urlsafe(32)),  # Random password for OAuth users
                full_name=name,
                role=UserRole.RECRUITER,
                active=True
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        
        # Log login activity
        ip_address = request.client.host if request.client else "unknown"
        user_agent = request.headers.get("User-Agent", "unknown")
        ActivityLogger.log_login(db, user, ip_address, user_agent)
        
        # Create JWT token
        access_token = create_jwt_token(data={"sub": email, "role": user.role.value})
        
        # Redirect to frontend with token
        return RedirectResponse(
            url=f"{FRONTEND_URL}/auth/callback?token={access_token}&provider=linkedin"
        )
        
    except Exception as e:
        print(f"LinkedIn OAuth error: {e}")
        import traceback
        traceback.print_exc()
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=linkedin_auth_failed")


# Old auth endpoints removed - now handled by auth_routes.py


# ============= Health Check =============

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        # Check if vector store is accessible
        from vector_store import get_collection_count
        candidate_count = get_collection_count()
        return {
            "status": "healthy",
            "candidate_count": candidate_count,
            "message": "Semantic matching engine is running"
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e)
        }

@app.get("/api/stats")
async def get_dashboard_stats(db: Session = Depends(get_db)):
    """Get comprehensive dashboard statistics"""
    try:
        from vector_store import get_all_candidates as fetch_all
        from db_models import User, ActivityLog
        from sqlalchemy import func, desc
        from datetime import datetime, timedelta
        
        # Debug: Test database connection
        logger.info(f"Database session: {db}")
        total_activities = db.query(ActivityLog).count()
        logger.info(f"Total activities in database: {total_activities}")
        
        # Get all candidates
        candidates = fetch_all()
        total_candidates = len(candidates)
        
        # Calculate candidate analytics
        candidate_analytics = {
            "total_candidates": total_candidates,
            "candidates_with_skills": len([c for c in candidates if c.get('skills')]),
            "avg_skills_per_candidate": sum(len(c.get('skills', [])) for c in candidates) / max(total_candidates, 1),
            "top_skills": {},
            "experience_distribution": {},
            "education_levels": {}
        }
        
        # Analyze skills distribution
        all_skills = []
        for candidate in candidates:
            skills = candidate.get('skills', [])
            all_skills.extend(skills)
            
            # Experience analysis
            experience = candidate.get('experience', '').lower()
            if 'senior' in experience or '5+' in experience or '10+' in experience:
                candidate_analytics['experience_distribution']['senior'] = candidate_analytics['experience_distribution'].get('senior', 0) + 1
            elif 'junior' in experience or 'entry' in experience or '0-2' in experience:
                candidate_analytics['experience_distribution']['junior'] = candidate_analytics['experience_distribution'].get('junior', 0) + 1
            elif 'mid' in experience or '3-5' in experience:
                candidate_analytics['experience_distribution']['mid'] = candidate_analytics['experience_distribution'].get('mid', 0) + 1
            else:
                candidate_analytics['experience_distribution']['other'] = candidate_analytics['experience_distribution'].get('other', 0) + 1
            
            # Education analysis
            education = candidate.get('education', '').lower()
            if 'phd' in education or 'doctorate' in education:
                candidate_analytics['education_levels']['phd'] = candidate_analytics['education_levels'].get('phd', 0) + 1
            elif 'master' in education or 'ms' in education or 'mba' in education:
                candidate_analytics['education_levels']['masters'] = candidate_analytics['education_levels'].get('masters', 0) + 1
            elif 'bachelor' in education or 'bs' in education or 'ba' in education:
                candidate_analytics['education_levels']['bachelors'] = candidate_analytics['education_levels'].get('bachelors', 0) + 1
            else:
                candidate_analytics['education_levels']['other'] = candidate_analytics['education_levels'].get('other', 0) + 1
        
        # Count top skills
        for skill in all_skills:
            if skill.strip():
                candidate_analytics['top_skills'][skill.strip()] = candidate_analytics['top_skills'].get(skill.strip(), 0) + 1
        
        # Get top 10 skills
        top_skills = sorted(candidate_analytics['top_skills'].items(), key=lambda x: x[1], reverse=True)[:10]
        candidate_analytics['top_skills'] = dict(top_skills)
        
        # User analytics
        total_users = db.query(User).count()
        active_users = db.query(User).filter(User.active == True).count()
        users_by_role = {}
        for role in ['recruiter', 'manager', 'admin']:
            count = db.query(User).filter(User.role == role).count()
            users_by_role[role] = count
        
        # Activity analytics (last 30 days)
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_activities = db.query(ActivityLog).filter(ActivityLog.timestamp >= thirty_days_ago).count()
        
        # Activity by type
        activity_by_type = {}
        activities = db.query(ActivityLog.action, func.count(ActivityLog.id)).group_by(ActivityLog.action).all()
        for action, count in activities:
            activity_by_type[action] = count
        
        # Recent activity (last 7 days)
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_activity_count = db.query(ActivityLog).filter(ActivityLog.timestamp >= seven_days_ago).count()
        
        # Chat analytics
        total_chat_queries = db.query(ActivityLog).filter(ActivityLog.action == "chat_query").count()
        
        # Chat queries today
        today = datetime.utcnow().date()
        chat_queries_today = db.query(ActivityLog).filter(
            ActivityLog.action == "chat_query",
            func.date(ActivityLog.timestamp) == today
        ).count()
        
        # Popular query types (based on metadata)
        chat_activities = db.query(ActivityLog).filter(ActivityLog.action == "chat_query").all()
        skill_searches = 0
        experience_searches = 0
        location_searches = 0
        general_queries = 0
        
        for activity in chat_activities:
            import json
            metadata = json.loads(activity.metadata_json) if activity.metadata_json else {}
            query_length = metadata.get('query_length', 0)
            if query_length > 0:
                # Simple categorization based on query length and content
                if query_length < 20:
                    general_queries += 1
                elif query_length < 50:
                    skill_searches += 1
                else:
                    experience_searches += 1
        
        # System health
        system_health = {
            "database_connected": True,
            "vector_store_accessible": len(candidates) > 0,
            "api_responsive": True,
            "last_updated": datetime.utcnow().isoformat()
        }
        
        # Comprehensive stats
        stats = {
            "candidate_analytics": candidate_analytics,
            "user_analytics": {
                "total_users": total_users,
                "active_users": active_users,
                "users_by_role": users_by_role
            },
            "activity_analytics": {
                "total_activities": db.query(ActivityLog).count(),
                "recent_activities_30d": recent_activities,
                "recent_activities_7d": recent_activity_count,
                "activity_by_type": activity_by_type
            },
            "chat_analytics": {
                "total_chat_queries": total_chat_queries,
                "queries_today": chat_queries_today,
                "avg_response_time": 2.5,  # Placeholder - would need timing data
                "popular_query_types": {
                    "skill_searches": skill_searches,
                    "experience_searches": experience_searches,
                    "location_searches": location_searches,
                    "general_queries": general_queries
                }
            },
            "system_health": system_health,
            "legacy_stats": {
                "total_candidates": total_candidates,
                "jobs_matched": 0,  # Would need match history tracking
                "avg_match_score": 0.0,  # Would need match history tracking
                "success_rate": 0.0  # Would need match history tracking
            }
        }
        
        return stats
        
    except Exception as e:
        logger.error(f"Error fetching comprehensive stats: {str(e)}")
        import traceback
        logger.error(f"Traceback: {traceback.format_exc()}")
        # Return basic stats if detailed analytics fail
        try:
            from vector_store import get_all_candidates as fetch_all
            candidates = fetch_all()
            return {
                "candidate_analytics": {
                    "total_candidates": len(candidates),
                    "candidates_with_skills": 0,
                    "avg_skills_per_candidate": 0,
                    "top_skills": {},
                    "experience_distribution": {},
                    "education_levels": {}
                },
                "user_analytics": {
                    "total_users": 0,
                    "active_users": 0,
                    "users_by_role": {}
                },
                "activity_analytics": {
                    "total_activities": 0,
                    "recent_activities_30d": 0,
                    "recent_activities_7d": 0,
                    "activity_by_type": {}
                },
                "system_health": {
                    "database_connected": False,
                    "vector_store_accessible": len(candidates) > 0,
                    "api_responsive": True,
                    "last_updated": datetime.utcnow().isoformat()
                },
                "legacy_stats": {
                    "total_candidates": len(candidates),
                    "jobs_matched": 0,
                    "avg_match_score": 0.0,
                    "success_rate": 0.0
                }
            }
        except Exception as fallback_error:
            logger.error(f"Fallback stats also failed: {str(fallback_error)}")
            raise HTTPException(status_code=500, detail=f"Error fetching stats: {str(e)}")

@app.post("/api/match", response_model=MatchResponse)
async def find_matches(request: JobMatchRequest, db: Session = Depends(get_db)):
    """Find matching candidates for a job description"""
    import time
    start_time = time.time()
    
    try:
        # Generate embedding for job description
        job_embedding = generate_embedding(request.job_text)
        
        # Query similar candidates from vector store
        similar_candidates = query_similar_candidates(job_embedding, top_k=20)
        
        # Calculate relevance scores and rank candidates
        ranked_candidates = []
        for candidate in similar_candidates:
            relevance_score = calculate_relevance_score(
                request.job_text, 
                candidate, 
                candidate.get('similarity_score', 0.0)
            )
            candidate['relevance_score'] = relevance_score
            ranked_candidates.append(candidate)
        
        # Sort by relevance score and take top 10
        ranked_candidates.sort(key=lambda x: x['relevance_score'], reverse=True)
        top_matches = ranked_candidates[:10]
        
        processing_time = time.time() - start_time
        
        # Log activity (using a default user for now since this endpoint doesn't require auth)
        try:
            from activity_logger import ActivityLogger
            from db_models import User
            
            # Get a default user or create a system user for tracking
            default_user = db.query(User).filter(User.role == 'recruiter').first()
            if default_user:
                ActivityLogger.log_job_match(
                    db=db,
                    user=default_user,
                    job_description_length=len(request.job_text),
                    matches_count=len(top_matches),
                    ip_address="127.0.0.1"  # Default IP for system tracking
                )
        except Exception as log_error:
            logger.warning(f"Failed to log job match activity: {log_error}")
        
        return MatchResponse(
            matches=top_matches,
            processing_time=processing_time
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error finding matches: {str(e)}")

@app.get("/api/explain/{candidate_id}", response_model=ExplanationResponse)
async def get_explanation(candidate_id: str):
    """Get explanation for why a candidate matches a job"""
    try:
        # Get candidate profile
        candidate = get_candidate_by_id(candidate_id)
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        # Generate explanation using LLM
        explanation = generate_explanation("", candidate)  # Job text not needed for cached explanations
        
        return ExplanationResponse(
            candidate_id=candidate_id,
            explanation=explanation
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating explanation: {str(e)}")

@app.get("/api/candidates")
async def get_all_candidates():
    """Get all candidates from the database"""
    try:
        from vector_store import get_all_candidates as fetch_all
        
        candidates = fetch_all()
        
        return {
            "candidates": candidates,
            "total": len(candidates)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching candidates: {str(e)}")

@app.post("/api/candidates")
async def upload_candidate(candidate: CandidateUpload, db: Session = Depends(get_db)):
    """Upload a new candidate profile to the database"""
    import time
    
    try:
        # Generate unique ID for the candidate
        candidate_id = f"cand_{uuid.uuid4().hex[:8]}"
        
        # Create text representation for embedding
        candidate_text = f"""
        Name: {candidate.name}
        Skills: {', '.join(candidate.skills)}
        Experience: {candidate.experience}
        Education: {candidate.education}
        Projects: {'; '.join(candidate.projects)}
        """
        
        # Generate embedding
        embedding = generate_embedding(candidate_text.strip())
        
        # Prepare metadata
        metadata = {
            "id": candidate_id,
            "name": candidate.name,
            "skills": candidate.skills,
            "experience": candidate.experience,
            "education": candidate.education,
            "projects": candidate.projects
        }
        
        # Store in vector database
        store_candidate_embeddings(candidate_id, embedding, metadata)
        
        # Log activity
        try:
            from activity_logger import ActivityLogger
            from db_models import User
            
            # Get a default user for tracking
            default_user = db.query(User).filter(User.role == 'recruiter').first()
            if default_user:
                ActivityLogger.log_candidate_create(
                    db=db,
                    user=default_user,
                    candidate_id=candidate_id,
                    candidate_name=candidate.name,
                    ip_address="127.0.0.1"
                )
        except Exception as log_error:
            logger.warning(f"Failed to log candidate creation activity: {log_error}")
        
        return {
            "message": "Candidate uploaded successfully",
            "candidate_id": candidate_id,
            "total_candidates": get_collection_count()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading candidate: {str(e)}")


@app.post("/api/candidates/bulk-upload")
async def bulk_upload_candidates(
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db)
):
    """Bulk upload multiple candidate documents"""
    import time
    from datetime import datetime
    from vector_store import store_candidate_embeddings
    from embeddings import generate_embedding
    
    try:
        results = []
        
        for file in files:
            try:
                # Validate file type
                if not file.filename:
                    results.append({
                        "file": "unknown",
                        "success": False,
                        "error": "No filename provided"
                    })
                    continue
                
                file_extension = file.filename.lower().split('.')[-1]
                if file_extension not in ['pdf', 'doc', 'docx']:
                    results.append({
                        "file": file.filename,
                        "success": False,
                        "error": f"Unsupported file type: {file_extension}"
                    })
                    continue
                
                # Generate unique candidate ID
                candidate_id = f"candidate_{int(time.time() * 1000)}_{file.filename}"
                
                # Save file to uploads directory
                upload_dir = "uploads/resumes"
                os.makedirs(upload_dir, exist_ok=True)
                file_path = os.path.join(upload_dir, f"{candidate_id}.{file_extension}")
                
                with open(file_path, "wb") as buffer:
                    content = await file.read()
                    buffer.write(content)
                
                # TODO: Implement document parsing and AI extraction
                # For now, create mock extracted data
                mock_candidate_data = {
                    "name": file.filename.replace(f'.{file_extension}', ''),
                    "skills": ["Python", "JavaScript", "React", "Node.js", "SQL"],
                    "experience": "3-5 years",
                    "education": "Bachelor's in Computer Science",
                    "projects": ["E-commerce platform", "Mobile app development", "Data analysis tool"]
                }
                
                # Generate embedding for the candidate profile
                profile_text = f"{mock_candidate_data['name']} - {', '.join(mock_candidate_data['skills'])} - {mock_candidate_data['experience']} - {mock_candidate_data['education']}"
                embedding = generate_embedding(profile_text)
                
                # Store in vector database
                store_candidate_embeddings(
                    candidate_id=candidate_id,
                    embedding=embedding,
                    metadata={
                        "name": mock_candidate_data["name"],
                        "skills": mock_candidate_data["skills"],
                        "experience": mock_candidate_data["experience"],
                        "education": mock_candidate_data["education"],
                        "projects": mock_candidate_data["projects"],
                        "resume_file": f"{candidate_id}.{file_extension}",
                        "upload_type": "bulk_upload",
                        "upload_date": datetime.now().isoformat()
                    }
                )
                
                results.append({
                    "file": file.filename,
                    "success": True,
                    "candidate_id": candidate_id,
                    "candidate": mock_candidate_data
                })
                
            except Exception as e:
                results.append({
                    "file": file.filename,
                    "success": False,
                    "error": str(e)
                })
        
        return {
            "message": f"Bulk upload completed. {len([r for r in results if r['success']])} of {len(files)} files processed successfully.",
            "results": results,
            "total_processed": len(results),
            "successful": len([r for r in results if r['success']]),
            "failed": len([r for r in results if not r['success']])
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error in bulk upload: {str(e)}")

@app.post("/api/candidates/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    name: str = Form(None)
):
    """Upload a candidate resume (PDF) and extract structured information"""
    try:
        # Validate file type
        if not file.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are allowed")
        
        # Generate unique ID and filename
        candidate_id = f"cand_{uuid.uuid4().hex[:8]}"
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        safe_filename = f"{candidate_id}_{timestamp}_{file.filename}"
        file_path = os.path.join("uploads", "resumes", safe_filename)
        
        # Ensure upload directory exists
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        
        # Save the uploaded file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Validate PDF
        if not validate_pdf(file_path):
            os.remove(file_path)
            raise HTTPException(status_code=400, detail="Invalid PDF file")
        
        # Extract text from PDF
        resume_text = extract_text_from_pdf(file_path)
        
        if not resume_text or len(resume_text.strip()) < 50:
            os.remove(file_path)
            raise HTTPException(status_code=400, detail="Could not extract sufficient text from PDF")
        
        # Parse resume with AI to extract structured data
        print("Parsing resume with AI...")
        parsed_data = parse_resume_with_ai(resume_text)
        
        # Validate and clean parsed data, use provided name if parsed name is missing
        parsed_data = validate_parsed_data(parsed_data, name)
        
        # Create searchable text from structured data
        searchable_text = create_searchable_text(parsed_data)
        
        # Add original resume text for context
        full_text = f"{searchable_text}\n\nOriginal Resume:\n{resume_text}"
        
        # Generate embedding from searchable text
        embedding = generate_embedding(full_text[:8000])  # Limit to avoid token limits
        
        # Prepare metadata with structured fields
        metadata = {
            "id": candidate_id,
            "name": parsed_data["name"],
            "skills": parsed_data["skills"],
            "experience": parsed_data["experience"],
            "education": parsed_data["education"],
            "projects": parsed_data["projects"],
            "resume_file": safe_filename,
            "upload_type": "pdf_resume",
            "upload_date": datetime.now().isoformat()
        }
        
        # Store in vector database
        store_candidate_embeddings(candidate_id, embedding, metadata)
        
        return {
            "message": "Resume uploaded and processed successfully",
            "candidate_id": candidate_id,
            "filename": safe_filename,
            "extracted_text_length": len(resume_text),
            "parsed_data": parsed_data,
            "total_candidates": get_collection_count()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        # Clean up file if error occurs
        if 'file_path' in locals() and os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Error processing resume: {str(e)}")


@app.post("/api/candidates/scrape-url")
async def scrape_profile_url_endpoint(
    url: str = Form(...),
    name: str = Form(None)
):
    """Scrape a profile URL, extract structured information, and save as PDF"""
    try:
        # Validate URL
        if not validate_url(url):
            raise HTTPException(status_code=400, detail="Invalid URL format")
        
        # Scrape the profile
        profile_data = scrape_profile_smart(url)
        
        if not profile_data.get('success'):
            raise HTTPException(status_code=400, detail="Failed to scrape profile URL")
        
        content = profile_data.get('content', '')
        
        if not content or len(content.strip()) < 50:
            raise HTTPException(status_code=400, detail="Could not extract sufficient content from URL")
        
        # Generate unique ID
        candidate_id = f"cand_{uuid.uuid4().hex[:8]}"
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # Parse profile content with AI based on platform
        print(f"Parsing {profile_data.get('platform')} profile with AI...")
        platform = profile_data.get('platform', 'generic')
        
        if platform == 'linkedin':
            parsed_data = parse_linkedin_profile(content)
        elif platform == 'github':
            parsed_data = parse_github_profile(content)
        else:
            parsed_data = parse_resume_with_ai(content)
        
        # Validate and clean parsed data, use provided name or extracted name
        parsed_data = validate_parsed_data(parsed_data, name)
        
        # Create searchable text from structured data
        searchable_text = create_searchable_text(parsed_data)
        
        # Add URL and original content for context
        full_text = f"{searchable_text}\n\nProfile URL: {url}\n\nOriginal Content:\n{content}"
        
        # Create PDF from scraped content
        pdf_filename = f"{candidate_id}_{timestamp}_profile.pdf"
        pdf_path = os.path.join("uploads", "profiles", pdf_filename)
        
        # Ensure upload directory exists
        os.makedirs(os.path.dirname(pdf_path), exist_ok=True)
        
        # Create PDF with structured data
        pdf_content = f"""
Profile: {parsed_data['name']}

URL: {url}
Platform: {platform}

Skills: {', '.join(parsed_data['skills'])}

Experience: {parsed_data['experience']}

Education: {parsed_data['education']}

Projects:
{chr(10).join('- ' + p for p in parsed_data['projects'])}

---
Original Content:
{content}
"""
        
        create_pdf_from_text(
            text=pdf_content,
            output_path=pdf_path,
            title=f"Profile: {parsed_data['name']}"
        )
        
        # Generate embedding from searchable text
        embedding = generate_embedding(full_text[:8000])  # Limit to avoid token limits
        
        # Prepare metadata with structured fields
        metadata = {
            "id": candidate_id,
            "name": parsed_data["name"],
            "skills": parsed_data["skills"],
            "experience": parsed_data["experience"],
            "education": parsed_data["education"],
            "projects": parsed_data["projects"],
            "profile_url": url,
            "profile_file": pdf_filename,
            "platform": platform,
            "upload_type": "url_profile",
            "upload_date": datetime.now().isoformat()
        }
        
        # Store in vector database
        store_candidate_embeddings(candidate_id, embedding, metadata)
        
        return {
            "message": "Profile scraped and saved successfully",
            "candidate_id": candidate_id,
            "url": url,
            "platform": platform,
            "pdf_filename": pdf_filename,
            "extracted_text_length": len(content),
            "parsed_data": parsed_data,
            "total_candidates": get_collection_count()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        # Clean up file if error occurs
        if 'pdf_path' in locals() and os.path.exists(pdf_path):
            os.remove(pdf_path)
        raise HTTPException(status_code=500, detail=f"Error scraping profile: {str(e)}")


@app.get("/api/candidates/{candidate_id}/file")
async def get_candidate_file(candidate_id: str):
    """Get the uploaded file for a candidate"""
    try:
        # Get candidate metadata
        candidate = get_candidate_by_id(candidate_id)
        
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        # Check for resume file
        if 'resume_file' in candidate:
            file_path = os.path.join("uploads", "resumes", candidate['resume_file'])
            if os.path.exists(file_path):
                return FileResponse(
                    file_path,
                    media_type='application/pdf',
                    filename=candidate['resume_file']
                )
        
        # Check for profile file
        if 'profile_file' in candidate:
            file_path = os.path.join("uploads", "profiles", candidate['profile_file'])
            if os.path.exists(file_path):
                return FileResponse(
                    file_path,
                    media_type='application/pdf',
                    filename=candidate['profile_file']
                )
        
        raise HTTPException(status_code=404, detail="No file found for this candidate")
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving file: {str(e)}")


@app.put("/api/candidates/{candidate_id}")
async def update_candidate(candidate_id: str, candidate: CandidateUpload):
    """Update an existing candidate profile"""
    try:
        # Check if candidate exists
        existing_candidate = get_candidate_by_id(candidate_id)
        
        if not existing_candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        # Create text representation for embedding
        candidate_text = f"""
        Name: {candidate.name}
        Skills: {', '.join(candidate.skills)}
        Experience: {candidate.experience}
        Education: {candidate.education}
        Projects: {'; '.join(candidate.projects)}
        """
        
        # Generate embedding
        embedding = generate_embedding(candidate_text.strip())
        
        # Prepare updated metadata (preserve upload_type and files if they exist)
        metadata = {
            "id": candidate_id,
            "name": candidate.name,
            "skills": candidate.skills,
            "experience": candidate.experience,
            "education": candidate.education,
            "projects": candidate.projects,
            "updated_date": datetime.now().isoformat()
        }
        
        # Preserve original upload metadata
        if 'resume_file' in existing_candidate:
            metadata['resume_file'] = existing_candidate['resume_file']
        if 'profile_file' in existing_candidate:
            metadata['profile_file'] = existing_candidate['profile_file']
        if 'profile_url' in existing_candidate:
            metadata['profile_url'] = existing_candidate['profile_url']
        if 'upload_type' in existing_candidate:
            metadata['upload_type'] = existing_candidate['upload_type']
        if 'upload_date' in existing_candidate:
            metadata['upload_date'] = existing_candidate['upload_date']
        
        # Update in vector database (delete and re-add with new embedding)
        from vector_store import delete_candidate, store_candidate_embeddings
        delete_candidate(candidate_id)
        store_candidate_embeddings(candidate_id, embedding, metadata)
        
        return {
            "message": "Candidate updated successfully",
            "candidate_id": candidate_id,
            "total_candidates": get_collection_count()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating candidate: {str(e)}")


@app.delete("/api/candidates/{candidate_id}")
async def delete_candidate_endpoint(candidate_id: str):
    """Delete a candidate from the database"""
    try:
        # Check if candidate exists
        candidate = get_candidate_by_id(candidate_id)
        
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        # Delete associated files if they exist
        if 'resume_file' in candidate:
            file_path = os.path.join("uploads", "resumes", candidate['resume_file'])
            if os.path.exists(file_path):
                try:
                    os.remove(file_path)
                except Exception as e:
                    print(f"Warning: Could not delete resume file: {e}")
        
        if 'profile_file' in candidate:
            file_path = os.path.join("uploads", "profiles", candidate['profile_file'])
            if os.path.exists(file_path):
                try:
                    os.remove(file_path)
                except Exception as e:
                    print(f"Warning: Could not delete profile file: {e}")
        
        # Delete from vector database
        from vector_store import delete_candidate
        delete_candidate(candidate_id)
        
        return {
            "message": "Candidate deleted successfully",
            "candidate_id": candidate_id,
            "total_candidates": get_collection_count()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting candidate: {str(e)}")


# ============= Screening Questions =============

@app.post("/api/screening-questions", response_model=ScreeningQuestionsResponse)
async def get_screening_questions(
    request: ScreeningQuestionsRequest,
    db: Session = Depends(get_db)
):
    """
    Generate screening questions for a candidate based on job description.
    
    This endpoint generates 10 tailored screening questions to assess the candidate's
    suitability for the specific job role.
    
    Note: Authentication removed to allow public access during development.
    Add back with: current_user: User = Depends(get_current_user) from auth_utils
    """
    try:
        # Get candidate profile
        candidate = get_candidate_by_id(request.candidate_id)
        
        if not candidate:
            raise HTTPException(status_code=404, detail=f"Candidate {request.candidate_id} not found")
        
        # Generate screening questions
        questions = generate_screening_questions(candidate, request.job_text)
        
        # Log activity
        try:
            from activity_logger import ActivityLogger
            from db_models import User
            
            # Get a default user for tracking
            default_user = db.query(User).filter(User.role == 'recruiter').first()
            if default_user:
                ActivityLogger.log_screening_create(
                    db=db,
                    user=default_user,
                    candidate_id=request.candidate_id,
                    questions_count=len(questions),
                    ip_address="127.0.0.1"
                )
        except Exception as log_error:
            logger.warning(f"Failed to log screening activity: {log_error}")
        
        return ScreeningQuestionsResponse(
            candidate_id=request.candidate_id,
            candidate_name=candidate.get('name', 'Unknown'),
            questions=questions
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating screening questions: {str(e)}")


@app.post("/api/evaluate-assessment", response_model=AssessmentEvaluationResponse)
async def evaluate_candidate_assessment(
    request: AssessmentEvaluationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Evaluate a candidate's assessment answers using LLM.
    
    This endpoint:
    - Scores each answer out of 10
    - Calculates average and total scores
    - Provides overall assessment
    - Identifies strengths and areas for improvement
    - Gives hiring recommendations
    """
    try:
        print(f"🚀 Evaluation request received for candidate: {request.candidate_id}")
        print(f"📝 Job text length: {len(request.job_text)}")
        print(f"📊 Number of answers: {len(request.answers)}")
        
        # Get candidate profile
        candidate = get_candidate_by_id(request.candidate_id)
        
        if not candidate:
            print(f"❌ Candidate not found: {request.candidate_id}")
            raise HTTPException(status_code=404, detail=f"Candidate {request.candidate_id} not found")
        
        print(f"✅ Candidate found: {candidate.get('name', 'Unknown')}")
        print(f"🤖 Starting LLM evaluation...")
        
        # Evaluate the assessment
        evaluation = evaluate_assessment(candidate, request.job_text, request.answers)
        
        print(f"✅ LLM evaluation complete")
        print(f"📈 Average score: {evaluation.get('average_score', 0.0)}")
        print(f"🎯 Hiring recommendation: {evaluation.get('hiring_recommendation', 'N/A')}")
        
        response = AssessmentEvaluationResponse(
            candidate_id=request.candidate_id,
            candidate_name=candidate.get('name', 'Unknown'),
            job_title=evaluation.get('job_title', 'Position'),
            question_scores=evaluation.get('question_scores', []),
            average_score=evaluation.get('average_score', 0.0),
            total_score=evaluation.get('total_score', 0.0),
            overall_assessment=evaluation.get('overall_assessment', ''),
            strengths=evaluation.get('strengths', []),
            areas_for_improvement=evaluation.get('areas_for_improvement', []),
            recommendations=evaluation.get('recommendations', []),
            hiring_recommendation=evaluation.get('hiring_recommendation', 'Recommend with Reservations')
        )
        
        # Save assessment report to database
        try:
            from db_models import AssessmentReport
            import json
            
            # Convert question_scores to JSON string
            question_scores_json = json.dumps(evaluation.get('question_scores', []))
            
            # Convert lists to JSON strings
            strengths_json = json.dumps(evaluation.get('strengths', []))
            areas_json = json.dumps(evaluation.get('areas_for_improvement', []))
            recommendations_json = json.dumps(evaluation.get('recommendations', []))
            
            # Create assessment report
            assessment_report = AssessmentReport(
                candidate_name=candidate.get('name', 'Unknown'),
                candidate_id=request.candidate_id,
                job_title=evaluation.get('job_title', 'Position'),
                job_description=request.job_text,
                average_score=str(evaluation.get('average_score', 0.0)),
                total_score=str(evaluation.get('total_score', 0.0)),
                hiring_recommendation=evaluation.get('hiring_recommendation', 'Recommend with Reservations'),
                question_scores=question_scores_json,
                overall_assessment=evaluation.get('overall_assessment', ''),
                strengths=strengths_json,
                areas_for_improvement=areas_json,
                recommendations=recommendations_json,
                created_by=current_user.id
            )
            
            db.add(assessment_report)
            db.commit()
            db.refresh(assessment_report)
            
            print(f"✅ Assessment report saved to database with ID: {assessment_report.id}")
            
        except Exception as e:
            print(f"⚠️ Failed to save assessment report to database: {str(e)}")
            # Don't fail the request if database save fails
        
        # Log activity
        try:
            from activity_logger import ActivityLogger
            from db_models import User
            
            # Get a default user for tracking
            default_user = db.query(User).filter(User.role == 'recruiter').first()
            if default_user:
                ActivityLogger.log_assessment_submit(
                    db=db,
                    user=default_user,
                    candidate_id=request.candidate_id,
                    score=evaluation.get('average_score', 0.0),
                    ip_address="127.0.0.1"
                )
        except Exception as log_error:
            logger.warning(f"Failed to log assessment activity: {log_error}")
        
        print(f"📤 Sending response to frontend")
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error in evaluation endpoint: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error evaluating assessment: {str(e)}")


@app.get("/api/profiles/search")
async def search_profiles(
    query: str = "",
    limit: int = 20,
    min_similarity: float = 0.0
):
    """
    Search for candidate profiles based on a query.
    
    Args:
        query: Search query (empty for all profiles)
        limit: Maximum number of results to return
        min_similarity: Minimum similarity score (0.0 to 1.0)
        
    Returns:
        List of matching candidate profiles with similarity scores
    """
    try:
        from vector_store import collection
        from rag_chat import search_relevant_candidates
        
        if query.strip():
            # Search with query
            candidates = search_relevant_candidates(collection, query, limit)
            # Filter by minimum similarity
            candidates = [c for c in candidates if c['similarity_score'] >= min_similarity]
        else:
            # Get all profiles (no query)
            try:
                # Get all documents from the collection
                results = collection.get(include=['documents', 'metadatas'])
                candidates = []
                
                if results and results['documents']:
                    for i, doc in enumerate(results['documents']):
                        metadata = results['metadatas'][i] if results['metadatas'] else {}
                        candidates.append({
                            'document': doc,
                            'metadata': metadata,
                            'similarity_score': 1.0,  # No similarity score for "all" results
                            'candidate_id': metadata.get('candidate_id', ''),
                            'name': metadata.get('name', 'Unknown'),
                            'skills': metadata.get('skills', '').split(',') if metadata.get('skills') else [],
                            'experience': metadata.get('experience', ''),
                        })
                
                # Limit results
                candidates = candidates[:limit]
                
            except Exception as e:
                logger.error(f"Error getting all profiles: {e}")
                candidates = []
        
        # Format response
        profile_list = []
        for candidate in candidates:
            profile_list.append({
                'id': candidate['candidate_id'],
                'name': candidate['name'],
                'skills': candidate['skills'],
                'experience': candidate['experience'],
                'similarity_score': candidate['similarity_score'],
                'profile_summary': candidate['document'][:200] + "..." if len(candidate['document']) > 200 else candidate['document']
            })
        
        return {
            'profiles': profile_list,
            'total_found': len(profile_list),
            'query': query,
            'limit': limit,
            'min_similarity': min_similarity
        }
        
    except Exception as e:
        logger.error(f"Error searching profiles: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error searching profiles: {str(e)}")

@app.get("/api/profiles/list")
async def list_all_profiles(
    limit: int = 50,
    offset: int = 0
):
    """
    List all candidate profiles with pagination.
    
    Args:
        limit: Maximum number of profiles to return
        offset: Number of profiles to skip
        
    Returns:
        Paginated list of all candidate profiles
    """
    try:
        from vector_store import collection
        
        # Get all documents from the collection
        results = collection.get(include=['documents', 'metadatas'])
        all_profiles = []
        
        if results and results['documents']:
            for i, doc in enumerate(results['documents']):
                metadata = results['metadatas'][i] if results['metadatas'] else {}
                all_profiles.append({
                    'id': metadata.get('candidate_id', f'candidate_{i}'),
                    'name': metadata.get('name', 'Unknown'),
                    'skills': metadata.get('skills', '').split(',') if metadata.get('skills') else [],
                    'experience': metadata.get('experience', ''),
                    'education': metadata.get('education', ''),
                    'profile_summary': doc[:300] + "..." if len(doc) > 300 else doc,
                    'created_at': metadata.get('created_at', ''),
                })
        
        # Apply pagination
        total_count = len(all_profiles)
        paginated_profiles = all_profiles[offset:offset + limit]
        
        return {
            'profiles': paginated_profiles,
            'total_count': total_count,
            'limit': limit,
            'offset': offset,
            'has_more': offset + limit < total_count
        }
        
    except Exception as e:
        logger.error(f"Error listing profiles: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error listing profiles: {str(e)}")

@app.get("/api/profiles/{profile_id}")
async def get_profile_details(profile_id: str):
    """
    Get detailed information about a specific candidate profile.
    
    Args:
        profile_id: ID of the candidate profile
        
    Returns:
        Detailed profile information
    """
    try:
        from vector_store import collection
        
        # Search for the specific profile
        results = collection.get(
            where={"candidate_id": profile_id},
            include=['documents', 'metadatas']
        )
        
        if not results or not results['documents']:
            raise HTTPException(status_code=404, detail="Profile not found")
        
        # Get the first (and should be only) result
        doc = results['documents'][0]
        metadata = results['metadatas'][0] if results['metadatas'] else {}
        
        return {
            'id': profile_id,
            'name': metadata.get('name', 'Unknown'),
            'skills': metadata.get('skills', '').split(',') if metadata.get('skills') else [],
            'experience': metadata.get('experience', ''),
            'education': metadata.get('education', ''),
            'full_profile': doc,
            'created_at': metadata.get('created_at', ''),
            'metadata': metadata
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting profile details: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting profile details: {str(e)}")

@app.post("/api/chat", response_model=ChatResponse)
async def chat_with_candidate_profiles(
    request: ChatRequest,
    db: Session = Depends(get_db)
):
    """
    Chat with candidate profiles using RAG (Retrieval-Augmented Generation).
    
    This endpoint:
    - Searches for relevant candidates based on the query
    - Uses Gemini to generate contextual responses
    - Maintains chat history for context
    - Returns relevant candidate references
    """
    try:
        # Convert chat history to dict format
        chat_history = [
            {'role': msg.role, 'content': msg.content}
            for msg in request.chat_history
        ]
        
        # Get the vector store collection
        from vector_store import collection
        
        # Call the RAG chat function
        result = chat_with_profiles(
            collection=collection,
            query=request.query,
            chat_history=chat_history,
            top_k=request.top_k
        )
        
        # Log activity
        try:
            from activity_logger import ActivityLogger
            from db_models import User
            
            # Get a default user for tracking
            default_user = db.query(User).filter(User.role == 'recruiter').first()
            if default_user:
                ActivityLogger.log_chat_query(
                    db=db,
                    user=default_user,
                    query_length=len(request.query),
                    results_count=len(result.get('relevant_candidates', [])),
                    ip_address="127.0.0.1"
                )
        except Exception as log_error:
            logger.warning(f"Failed to log chat activity: {log_error}")
        
        return ChatResponse(**result)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in chat endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing chat: {str(e)}")


# Recruitment Portal API Endpoints

@app.get("/api/recruitment-portals")
async def get_available_portals():
    """Get list of available recruitment portals"""
    try:
        portals = portal_manager.get_available_portals()
        return {
            "success": True,
            "portals": portals,
            "total": len(portals)
        }
    except Exception as e:
        logger.error(f"Error getting available portals: {e}")
        raise HTTPException(status_code=500, detail="Failed to get available portals")

@app.post("/api/recruitment-portals/search")
async def search_profiles(
    job_description: str = Form(...),
    portal_ids: str = Form(...),  # JSON string of portal IDs
    filters: str = Form("{}"),   # JSON string of filters
    current_user: User = Depends(get_current_active_user)
):
    """Search for profiles across multiple recruitment portals"""
    try:
        # Parse portal IDs and filters
        import json
        portal_list = json.loads(portal_ids)
        filter_dict = json.loads(filters)
        
        if not job_description.strip():
            raise HTTPException(status_code=400, detail="Job description is required")
        
        if not portal_list:
            raise HTTPException(status_code=400, detail="At least one portal must be selected")
        
        # Search across selected portals
        results = portal_manager.search_all_portals(
            job_description=job_description,
            portal_ids=portal_list,
            filters=filter_dict
        )
        
        # Convert ProfileResult objects to dictionaries
        profile_dicts = []
        for result in results:
            profile_dict = {
                "id": result.id,
                "name": result.name,
                "title": result.title,
                "company": result.company,
                "location": result.location,
                "experience": result.experience,
                "skills": result.skills,
                "education": result.education,
                "profile_url": result.profile_url,
                "match_score": result.match_score,
                "portal": result.portal,
                "summary": result.summary,
                "last_active": result.last_active,
                "profile_image": result.profile_image
            }
            profile_dicts.append(profile_dict)
        
        return {
            "success": True,
            "profiles": profile_dicts,
            "total": len(profile_dicts),
            "search_criteria": {
                "job_description": job_description,
                "portals": portal_list,
                "filters": filter_dict
            }
        }
        
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=400, detail="Invalid JSON format for portal_ids or filters")
    except Exception as e:
        logger.error(f"Error searching profiles: {e}")
        raise HTTPException(status_code=500, detail="Failed to search profiles")

@app.post("/api/recruitment-portals/search/{portal_id}")
async def search_single_portal(
    portal_id: str,
    job_description: str = Form(...),
    filters: str = Form("{}"),
    current_user: User = Depends(get_current_active_user)
):
    """Search for profiles on a specific recruitment portal"""
    try:
        import json
        filter_dict = json.loads(filters)
        
        if not job_description.strip():
            raise HTTPException(status_code=400, detail="Job description is required")
        
        if portal_id not in portal_manager.portals:
            raise HTTPException(status_code=404, detail=f"Portal '{portal_id}' not available")
        
        # Search on specific portal
        portal = portal_manager.portals[portal_id]
        results = portal.search_profiles(job_description, filter_dict)
        
        # Convert ProfileResult objects to dictionaries
        profile_dicts = []
        for result in results:
            profile_dict = {
                "id": result.id,
                "name": result.name,
                "title": result.title,
                "company": result.company,
                "location": result.location,
                "experience": result.experience,
                "skills": result.skills,
                "education": result.education,
                "profile_url": result.profile_url,
                "match_score": result.match_score,
                "portal": result.portal,
                "summary": result.summary,
                "last_active": result.last_active,
                "profile_image": result.profile_image
            }
            profile_dicts.append(profile_dict)
        
        return {
            "success": True,
            "profiles": profile_dicts,
            "total": len(profile_dicts),
            "portal": portal_id,
            "search_criteria": {
                "job_description": job_description,
                "filters": filter_dict
            }
        }
        
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=400, detail="Invalid JSON format for filters")
    except Exception as e:
        logger.error(f"Error searching portal {portal_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to search portal {portal_id}")

@app.post("/api/recruitment-portals/add-candidate")
async def add_profile_to_candidates(
    profile_data: dict,
    current_user: User = Depends(get_current_active_user)
):
    """Add a profile from recruitment portal to candidates database"""
    try:
        # Extract profile data
        name = profile_data.get("name", "")
        title = profile_data.get("title", "")
        company = profile_data.get("company", "")
        location = profile_data.get("location", "")
        experience = profile_data.get("experience", "")
        skills = profile_data.get("skills", [])
        education = profile_data.get("education", "")
        summary = profile_data.get("summary", "")
        profile_url = profile_data.get("profile_url", "")
        portal = profile_data.get("portal", "")
        
        if not name:
            raise HTTPException(status_code=400, detail="Name is required")
        
        # Create candidate profile
        candidate_profile = {
            "name": name,
            "title": title,
            "company": company,
            "location": location,
            "experience": experience,
            "skills": skills,
            "education": education,
            "summary": summary,
            "profile_url": profile_url,
            "source": f"Recruitment Portal: {portal}",
            "upload_date": datetime.now().isoformat(),
            "upload_type": "recruitment_portal"
        }
        
        # Store in vector database
        candidate_id = str(uuid.uuid4())
        embedding = generate_embedding(f"{name} {title} {company} {summary}")
        
        store_candidate_embeddings(
            candidate_id=candidate_id,
            embedding=embedding,
            metadata=candidate_profile
        )
        
        return {
            "success": True,
            "message": f"Profile '{name}' added to candidates successfully",
            "candidate_id": candidate_id,
            "total_candidates": get_collection_count()
        }
        
    except Exception as e:
        logger.error(f"Error adding profile to candidates: {e}")
        raise HTTPException(status_code=500, detail="Failed to add profile to candidates")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app", 
        host=os.getenv("BACKEND_HOST", "0.0.0.0"), 
        port=int(os.getenv("BACKEND_PORT", 8000)), 
        reload=True
    )
