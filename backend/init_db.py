"""
Database initialization script
Creates tables and optionally seeds initial admin user
"""
from database import engine, SessionLocal, Base
from db_models import User, ActivityLog, UserRole, JobDescription, AssessmentReport
from auth_utils import get_password_hash
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def init_database():
    """Initialize database tables"""
    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created successfully!")

def create_admin_user(email: str = "admin@example.com", password: str = "admin123456"):
    """Create initial admin user if not exists"""
    db = SessionLocal()
    try:
        # Check if admin already exists
        existing_admin = db.query(User).filter(User.email == email).first()
        if existing_admin:
            logger.info(f"Admin user already exists: {email}")
            return existing_admin
        
        # Create admin user
        admin_user = User(
            email=email,
            password_hash=get_password_hash(password),
            role=UserRole.ADMIN,
            full_name="System Administrator",
            active=True
        )
        
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        
        logger.info(f"✅ Admin user created successfully!")
        logger.info(f"   Email: {email}")
        logger.info(f"   Password: {password}")
        logger.info(f"   ⚠️  Please change the password after first login!")
        
        return admin_user
        
    except Exception as e:
        logger.error(f"Failed to create admin user: {e}")
        db.rollback()
        raise
    finally:
        db.close()

def seed_test_users():
    """Create test users for development"""
    db = SessionLocal()
    try:
        test_users = [
            {
                "email": "recruiter@example.com",
                "password": "recruiter123",
                "role": UserRole.RECRUITER,
                "full_name": "Test Recruiter"
            },
            {
                "email": "manager@example.com",
                "password": "manager123",
                "role": UserRole.MANAGER,
                "full_name": "Test Manager"
            }
        ]
        
        for user_data in test_users:
            existing = db.query(User).filter(User.email == user_data["email"]).first()
            if not existing:
                user = User(
                    email=user_data["email"],
                    password_hash=get_password_hash(user_data["password"]),
                    role=user_data["role"],
                    full_name=user_data["full_name"],
                    active=True
                )
                db.add(user)
                logger.info(f"Created test user: {user_data['email']}")
        
        db.commit()
        logger.info("Test users created successfully!")
        
    except Exception as e:
        logger.error(f"Failed to create test users: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    logger.info("🚀 Initializing database...")
    
    # Create tables
    init_database()
    
    # Create admin user
    create_admin_user()
    
    # Create test users (optional - comment out for production)
    seed_test_users()
    
    logger.info("✅ Database initialization complete!")

