from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Enum
from sqlalchemy.orm import relationship
import enum
from db.database import Base
from datetime import datetime

class RoleEnum(str, enum.Enum):
    ADMIN = "ADMIN"
    CLUB_MEMBER = "CLUB_MEMBER"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(Enum(RoleEnum), default=RoleEnum.CLUB_MEMBER, nullable=False)
    club_id = Column(Integer, ForeignKey("clubs.id"), nullable=True)
    
    club = relationship("Club", back_populates="users")

class Club(Base):
    __tablename__ = "clubs"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    college_name = Column(String, nullable=False)
    logo_path = Column(String, nullable=True)
    college_logo_path = Column(String, nullable=True)
    
    users = relationship("User", back_populates="club")
    events = relationship("Event", back_populates="club")

class Venue(Base):
    __tablename__ = "venues"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    capacity = Column(Integer, nullable=True)
    location = Column(String, nullable=True)

class Event(Base):
    __tablename__ = "events"
    
    id = Column(Integer, primary_key=True, index=True)
    club_id = Column(Integer, ForeignKey("clubs.id"), nullable=False)
    title = Column(String, index=True, nullable=False)
    date_time = Column(DateTime, nullable=False)
    venue = Column(String, nullable=False)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=True)
    
    resource_person = Column(String, nullable=True)
    organizers = Column(String, nullable=True)
    faculty_coordinator = Column(String, nullable=True)
    total_participants = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    generated_whatsapp_report = Column(Text, nullable=True)
    generated_permission_letter = Column(Text, nullable=True)
    generated_circular = Column(Text, nullable=True)
    
    club = relationship("Club", back_populates="events")
    documents = relationship("Document", back_populates="event", cascade="all, delete-orphan")
    venue_rel = relationship("Venue")


class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    doc_type = Column(String, nullable=False) # e.g., "poster", "permission_letter", "attendance", "circular", "sample_certificate", "report", "bill", "pictures", "additional_paper"
    file_path = Column(String, nullable=False)
    
    event = relationship("Event", back_populates="documents")

