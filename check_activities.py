#!/usr/bin/env python3
"""
Script to check activities in the database directly
"""
import os
import sys
sys.path.append('backend')

from backend.database import get_db
from backend.db_models import ActivityLog, User
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

def check_activities():
    print("🔍 Checking Activities in Database...")
    print("=" * 50)
    
    try:
        # Get database session
        db = next(get_db())
        
        # Check total activities
        total_activities = db.query(ActivityLog).count()
        print(f"📊 Total Activities: {total_activities}")
        
        # Check activities by type
        from sqlalchemy import func
        activities_by_type = db.query(
            ActivityLog.action, 
            func.count(ActivityLog.id)
        ).group_by(ActivityLog.action).all()
        
        print(f"\n📈 Activities by Type:")
        for action, count in activities_by_type:
            print(f"  - {action}: {count}")
        
        # Check recent activities (last 7 days)
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_activities = db.query(ActivityLog).filter(
            ActivityLog.timestamp >= seven_days_ago
        ).count()
        print(f"\n🕐 Recent Activities (7 days): {recent_activities}")
        
        # Check users
        total_users = db.query(User).count()
        active_users = db.query(User).filter(User.active == True).count()
        print(f"\n👥 Users:")
        print(f"  - Total: {total_users}")
        print(f"  - Active: {active_users}")
        
        # Show recent activities
        recent_logs = db.query(ActivityLog).order_by(
            ActivityLog.timestamp.desc()
        ).limit(10).all()
        
        print(f"\n📋 Recent Activity Logs:")
        for log in recent_logs:
            user = db.query(User).filter(User.id == log.user_id).first()
            user_email = user.email if user else "Unknown"
            print(f"  - {log.timestamp.strftime('%Y-%m-%d %H:%M:%S')} | {user_email} | {log.action} | {log.entity_type}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error checking activities: {e}")
        return False

if __name__ == "__main__":
    check_activities()
