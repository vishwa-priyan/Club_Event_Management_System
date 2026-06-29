from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

import schemas
from db import models
from api import deps
from services.file_manager import save_upload_file

router = APIRouter()

@router.post("/", response_model=schemas.EventOut)
def create_event(
    event_in: schemas.EventCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    if not current_user.club_id:
        raise HTTPException(status_code=400, detail="User does not belong to any club")
        
    new_event = models.Event(
        **event_in.model_dump(),
        club_id=current_user.club_id
    )
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    return new_event

@router.get("/", response_model=List[schemas.EventOut])
def read_events(
    skip: int = 0, limit: int = 100,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    if current_user.role == models.RoleEnum.ADMIN:
        events = db.query(models.Event).offset(skip).limit(limit).all()
    else:
        events = db.query(models.Event).filter(models.Event.club_id == current_user.club_id).offset(skip).limit(limit).all()
    return events

@router.post("/{event_id}/documents", response_model=schemas.DocumentOut)
def upload_event_document(
    event_id: int,
    doc_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
        
    if current_user.role != models.RoleEnum.ADMIN and event.club_id != current_user.club_id:
        raise HTTPException(status_code=403, detail="Not authorized to upload documents for this event")
        
    file_path = save_upload_file(file, event.club_id, event_id, doc_type)
    
    new_doc = models.Document(
        event_id=event_id,
        doc_type=doc_type,
        file_path=file_path
    )
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)
    
    return new_doc

@router.get("/{event_id}", response_model=schemas.EventOut)
def read_event(
    event_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if current_user.role != models.RoleEnum.ADMIN and event.club_id != current_user.club_id:
        raise HTTPException(status_code=403, detail="Not authorized to view this event")
    return event

@router.put("/{event_id}", response_model=schemas.EventOut)
def update_event(
    event_id: int,
    event_in: schemas.EventUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if current_user.role != models.RoleEnum.ADMIN and event.club_id != current_user.club_id:
        raise HTTPException(status_code=403, detail="Not authorized to update this event")
        
    update_data = event_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(event, field, value)
        
    db.commit()
    db.refresh(event)
    return event

