from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

import schemas
from db import models
from api import deps
from services.file_manager import save_upload_file

router = APIRouter()

@router.post("/", response_model=schemas.ClubOut)
def create_club(
    club_in: schemas.ClubCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_admin)
):
    club = db.query(models.Club).filter(models.Club.name == club_in.name).first()
    if club:
        raise HTTPException(status_code=400, detail="Club already exists.")
    
    new_club = models.Club(name=club_in.name, college_name=club_in.college_name)
    db.add(new_club)
    db.commit()
    db.refresh(new_club)
    return new_club

@router.get("/", response_model=List[schemas.ClubOut])
def read_clubs(
    skip: int = 0, limit: int = 100, 
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    clubs = db.query(models.Club).offset(skip).limit(limit).all()
    return clubs

@router.post("/{club_id}/logo")
def upload_club_logo(
    club_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    club = db.query(models.Club).filter(models.Club.id == club_id).first()
    if not club:
        raise HTTPException(status_code=404, detail="Club not found")
    if current_user.role != models.RoleEnum.ADMIN and current_user.club_id != club_id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this club")
        
    file_path = save_upload_file(file, club_id, doc_type="club_logo")
    club.logo_path = file_path
    db.commit()
    return {"msg": "Logo uploaded successfully", "path": file_path}

@router.post("/{club_id}/college-logo")
def upload_college_logo(
    club_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    club = db.query(models.Club).filter(models.Club.id == club_id).first()
    if not club:
        raise HTTPException(status_code=404, detail="Club not found")
    if current_user.role != models.RoleEnum.ADMIN and current_user.club_id != club_id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this club")
        
    file_path = save_upload_file(file, club_id, doc_type="college_logo")
    club.college_logo_path = file_path
    db.commit()
    return {"msg": "College logo uploaded successfully", "path": file_path}

@router.put("/{club_id}", response_model=schemas.ClubOut)
def update_club(
    club_id: int,
    club_in: schemas.ClubUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    club = db.query(models.Club).filter(models.Club.id == club_id).first()
    if not club:
        raise HTTPException(status_code=404, detail="Club not found")
    if current_user.role != models.RoleEnum.ADMIN and current_user.club_id != club_id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this club")
        
    update_data = club_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(club, field, value)
        
    db.commit()
    db.refresh(club)
    return club

