import google.generativeai as genai
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from core.config import settings
from db import models
from api import deps
from pydantic import BaseModel

router = APIRouter()

genai.configure(api_key=settings.GEMINI_API_KEY)

class GenerateRequest(BaseModel):
    event_id: int
    doc_type: str # "whatsapp_report", "permission_letter", "circular"

@router.post("/generate")
def generate_document(
    req: GenerateRequest,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    if not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API key not configured")
        
    event = db.query(models.Event).filter(models.Event.id == req.event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
        
    if current_user.role != models.RoleEnum.ADMIN and event.club_id != current_user.club_id:
        raise HTTPException(status_code=403, detail="Not authorized for this event")
        
    # Check Cache first
    if req.doc_type == "whatsapp_report" and event.generated_whatsapp_report:
        return {"content": event.generated_whatsapp_report}
    elif req.doc_type == "permission_letter" and event.generated_permission_letter:
        return {"content": event.generated_permission_letter}
    elif req.doc_type == "circular" and event.generated_circular:
        return {"content": event.generated_circular}
        
    club = db.query(models.Club).filter(models.Club.id == event.club_id).first()
    
    prompt = f"Event Details:\nTitle: {event.title}\nDate/Time: {event.date_time}\nVenue: {event.venue}\nResource Person: {event.resource_person}\nOrganizers: {event.organizers}\nFaculty Coordinator: {event.faculty_coordinator}\nClub: {club.name}\nCollege: {club.college_name}\n\n"
    
    if req.doc_type == "whatsapp_report":
        prompt += "Based on the details above, write a professional WhatsApp report summarizing the event."
    elif req.doc_type == "permission_letter":
        prompt += "Based on the details above, write a formal permission letter addressed to the principal of the college requesting permission to conduct this event."
    elif req.doc_type == "circular":
        prompt += "Based on the details above, write a formal circular announcing this event to the students."
    else:
        raise HTTPException(status_code=400, detail="Invalid doc_type")
        
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content(prompt)
        content = response.text
        
        # Save to Cache
        if req.doc_type == "whatsapp_report":
            event.generated_whatsapp_report = content
        elif req.doc_type == "permission_letter":
            event.generated_permission_letter = content
        elif req.doc_type == "circular":
            event.generated_circular = content
            
        db.commit()
        return {"content": content}
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to generate content: {str(e)}")


