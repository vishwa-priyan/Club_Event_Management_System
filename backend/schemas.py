from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime
from db.models import RoleEnum

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str
    role: RoleEnum = RoleEnum.CLUB_MEMBER
    club_id: Optional[int] = None

class UserUpdate(BaseModel):
    username: Optional[str] = None
    password: Optional[str] = None
    role: Optional[RoleEnum] = None
    club_id: Optional[int] = None

class UserOut(UserBase):
    id: int
    role: RoleEnum
    club_id: Optional[int]
    
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class ClubBase(BaseModel):
    name: str
    college_name: str

class ClubCreate(ClubBase):
    pass

class ClubUpdate(BaseModel):
    name: Optional[str] = None
    college_name: Optional[str] = None

class ClubOut(ClubBase):
    id: int
    logo_path: Optional[str] = None
    college_logo_path: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)

class VenueBase(BaseModel):
    name: str
    capacity: Optional[int] = None
    location: Optional[str] = None

class VenueCreate(VenueBase):
    pass

class VenueOut(VenueBase):
    id: int
    
    model_config = ConfigDict(from_attributes=True)

class EventBase(BaseModel):
    title: str
    date_time: datetime
    venue: str
    venue_id: Optional[int] = None
    resource_person: Optional[str] = None
    organizers: Optional[str] = None
    faculty_coordinator: Optional[str] = None
    total_participants: Optional[int] = None

class EventCreate(EventBase):
    pass

class EventUpdate(BaseModel):
    title: Optional[str] = None
    date_time: Optional[datetime] = None
    venue: Optional[str] = None
    venue_id: Optional[int] = None
    resource_person: Optional[str] = None
    organizers: Optional[str] = None
    faculty_coordinator: Optional[str] = None
    total_participants: Optional[int] = None

class DocumentOut(BaseModel):
    id: int
    event_id: int
    doc_type: str
    file_path: str
    
    model_config = ConfigDict(from_attributes=True)

class EventOut(EventBase):
    id: int
    club_id: int
    created_at: datetime
    generated_whatsapp_report: Optional[str] = None
    generated_permission_letter: Optional[str] = None
    generated_circular: Optional[str] = None
    documents: List[DocumentOut] = []
    venue_rel: Optional[VenueOut] = None
    
    model_config = ConfigDict(from_attributes=True)


