import os
import shutil
from fastapi import UploadFile

UPLOAD_DIR = "uploads"

def save_upload_file(upload_file: UploadFile, club_id: int, event_id: int = None, doc_type: str = "") -> str:
    # Directory structure: uploads/club_{club_id}/event_{event_id}/
    # Or for club logo: uploads/club_{club_id}/logo_{filename}
    
    if event_id:
        dest_dir = os.path.join(UPLOAD_DIR, f"club_{club_id}", f"event_{event_id}")
    else:
        dest_dir = os.path.join(UPLOAD_DIR, f"club_{club_id}")
        
    os.makedirs(dest_dir, exist_ok=True)
    
    filename = f"{doc_type}_{upload_file.filename}" if doc_type else upload_file.filename
    dest_path = os.path.join(dest_dir, filename)
    
    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
        
    # Return relative path to serve it via static files
    return dest_path.replace("\\", "/")
