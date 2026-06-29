from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import schemas
from db import models
from api import deps

router = APIRouter()

@router.get("/", response_model=List[schemas.VenueOut])
def get_venues(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    venues = db.query(models.Venue).all()
    return venues

@router.post("/", response_model=schemas.VenueOut)
def create_venue(
    venue_in: schemas.VenueCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_admin)
):
    venue = db.query(models.Venue).filter(models.Venue.name == venue_in.name).first()
    if venue:
        raise HTTPException(status_code=400, detail="Venue already exists")
    
    new_venue = models.Venue(
        name=venue_in.name,
        capacity=venue_in.capacity,
        location=venue_in.location
    )
    db.add(new_venue)
    db.commit()
    db.refresh(new_venue)
    return new_venue

@router.delete("/{venue_id}")
def delete_venue(
    venue_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_admin)
):
    venue = db.query(models.Venue).filter(models.Venue.id == venue_id).first()
    if not venue:
        raise HTTPException(status_code=404, detail="Venue not found")
        
    db.delete(venue)
    db.commit()
    return {"msg": "Venue deleted successfully"}
