import os
import sys

# Ensure backend directory is in python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from db.database import SessionLocal, engine, Base
from db.models import User, Club, RoleEnum
from core.security import get_password_hash

def seed():
    # Make sure tables are created
    Base.metadata.create_all(bind=engine)
    
    db: Session = SessionLocal()
    try:
        # Check if club already exists
        club = db.query(Club).filter(Club.name == "NSS Club").first()
        if not club:
            club = Club(
                name="NSS Club",
                college_name="PSG Institute of Technology and Applied Research"
            )
            db.add(club)
            db.commit()
            db.refresh(club)
            print(f"Created Club: {club.name}")
        else:
            print(f"Club: {club.name} already exists")
        
        # Check if admin already exists
        admin_username = "admin"
        admin = db.query(User).filter(User.username == admin_username).first()
        if not admin:
            admin = User(
                username=admin_username,
                password_hash=get_password_hash("admin123"),
                role=RoleEnum.ADMIN,
                club_id=club.id
            )
            db.add(admin)
            db.commit()
            print(f"Created Admin user: {admin_username} with password: admin123")
        else:
            print(f"Admin user {admin_username} already exists")
            
        # Check if member already exists
        member_username = "nss_member"
        member = db.query(User).filter(User.username == member_username).first()
        if not member:
            member = User(
                username=member_username,
                password_hash=get_password_hash("nss123"),
                role=RoleEnum.CLUB_MEMBER,
                club_id=club.id
            )
            db.add(member)
            db.commit()
            print(f"Created Club Member user: {member_username} with password: nss123")
        else:
            print(f"Club Member user {member_username} already exists")
            
    finally:
        db.close()

if __name__ == "__main__":
    seed()
