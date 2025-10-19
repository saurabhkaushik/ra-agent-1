"""
Activity logging utility for tracking user actions
"""
from sqlalchemy.orm import Session
from db_models import ActivityLog, User
from datetime import datetime
import json
from typing import Optional, Dict, Any
import logging

logger = logging.getLogger(__name__)

class ActivityLogger:
    """Utility class for logging user activities"""
    
    @staticmethod
    def log_activity(
        db: Session,
        user_id: int,
        action: str,
        entity_type: Optional[str] = None,
        entity_id: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None
    ) -> ActivityLog:
        """
        Log a user activity to the database.
        
        Args:
            db: Database session
            user_id: ID of the user performing the action
            action: Action name (e.g., "login", "job_match", "create_candidate")
            entity_type: Type of entity affected (e.g., "candidate", "job", "user")
            entity_id: ID of the affected entity
            metadata: Additional data as dictionary (will be JSON serialized)
            ip_address: Client IP address
            user_agent: Client user agent string
            
        Returns:
            Created ActivityLog instance
        """
        try:
            # Serialize metadata to JSON if provided
            metadata_json = None
            if metadata:
                metadata_json = json.dumps(metadata)
            
            # Create activity log entry
            activity = ActivityLog(
                user_id=user_id,
                action=action,
                entity_type=entity_type,
                entity_id=entity_id,
                timestamp=datetime.utcnow(),
                metadata_json=metadata_json,
                ip_address=ip_address,
                user_agent=user_agent
            )
            
            db.add(activity)
            db.commit()
            db.refresh(activity)
            
            logger.info(f"Activity logged: user_id={user_id}, action={action}, entity_type={entity_type}")
            return activity
            
        except Exception as e:
            logger.error(f"Failed to log activity: {e}")
            db.rollback()
            raise
    
    @staticmethod
    def log_login(db: Session, user: User, ip_address: str, user_agent: str) -> ActivityLog:
        """Log a user login"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=user.id,
            action="login",
            metadata={"email": user.email, "role": user.role.value},
            ip_address=ip_address,
            user_agent=user_agent
        )
    
    @staticmethod
    def log_logout(db: Session, user: User, ip_address: str, user_agent: str) -> ActivityLog:
        """Log a user logout"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=user.id,
            action="logout",
            ip_address=ip_address,
            user_agent=user_agent
        )
    
    @staticmethod
    def log_job_match(
        db: Session,
        user: User,
        job_description_length: int,
        matches_count: int,
        ip_address: str
    ) -> ActivityLog:
        """Log a job matching operation"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=user.id,
            action="job_match",
            entity_type="job",
            metadata={
                "job_description_length": job_description_length,
                "matches_count": matches_count
            },
            ip_address=ip_address
        )
    
    @staticmethod
    def log_candidate_create(
        db: Session,
        user: User,
        candidate_id: str,
        candidate_name: str,
        ip_address: str
    ) -> ActivityLog:
        """Log candidate creation"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=user.id,
            action="create_candidate",
            entity_type="candidate",
            entity_id=candidate_id,
            metadata={"candidate_name": candidate_name},
            ip_address=ip_address
        )
    
    @staticmethod
    def log_candidate_update(
        db: Session,
        user: User,
        candidate_id: str,
        candidate_name: str,
        ip_address: str
    ) -> ActivityLog:
        """Log candidate update"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=user.id,
            action="update_candidate",
            entity_type="candidate",
            entity_id=candidate_id,
            metadata={"candidate_name": candidate_name},
            ip_address=ip_address
        )
    
    @staticmethod
    def log_candidate_delete(
        db: Session,
        user: User,
        candidate_id: str,
        ip_address: str
    ) -> ActivityLog:
        """Log candidate deletion"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=user.id,
            action="delete_candidate",
            entity_type="candidate",
            entity_id=candidate_id,
            ip_address=ip_address
        )
    
    @staticmethod
    def log_screening_create(
        db: Session,
        user: User,
        candidate_id: str,
        questions_count: int,
        ip_address: str
    ) -> ActivityLog:
        """Log screening questions generation"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=user.id,
            action="create_screening",
            entity_type="screening",
            entity_id=candidate_id,
            metadata={"questions_count": questions_count},
            ip_address=ip_address
        )
    
    @staticmethod
    def log_assessment_submit(
        db: Session,
        user: User,
        candidate_id: str,
        score: float,
        ip_address: str
    ) -> ActivityLog:
        """Log assessment submission"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=user.id,
            action="submit_assessment",
            entity_type="assessment",
            entity_id=candidate_id,
            metadata={"score": score},
            ip_address=ip_address
        )
    
    @staticmethod
    def log_chat_query(
        db: Session,
        user: User,
        query_length: int,
        results_count: int,
        ip_address: str
    ) -> ActivityLog:
        """Log chat with profiles query"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=user.id,
            action="chat_query",
            entity_type="chat",
            metadata={
                "query_length": query_length,
                "results_count": results_count
            },
            ip_address=ip_address
        )
    
    @staticmethod
    def log_user_create(
        db: Session,
        admin_user: User,
        new_user_id: int,
        new_user_email: str,
        new_user_role: str,
        ip_address: str
    ) -> ActivityLog:
        """Log user creation by admin"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=admin_user.id,
            action="create_user",
            entity_type="user",
            entity_id=str(new_user_id),
            metadata={
                "new_user_email": new_user_email,
                "new_user_role": new_user_role
            },
            ip_address=ip_address
        )
    
    @staticmethod
    def log_user_update(
        db: Session,
        admin_user: User,
        updated_user_id: int,
        changes: Dict[str, Any],
        ip_address: str
    ) -> ActivityLog:
        """Log user update by admin"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=admin_user.id,
            action="update_user",
            entity_type="user",
            entity_id=str(updated_user_id),
            metadata={"changes": changes},
            ip_address=ip_address
        )
    
    @staticmethod
    def log_user_delete(
        db: Session,
        admin_user: User,
        deleted_user_id: int,
        deleted_user_email: str,
        ip_address: str
    ) -> ActivityLog:
        """Log user deletion by admin"""
        return ActivityLogger.log_activity(
            db=db,
            user_id=admin_user.id,
            action="delete_user",
            entity_type="user",
            entity_id=str(deleted_user_id),
            metadata={"deleted_user_email": deleted_user_email},
            ip_address=ip_address
        )

