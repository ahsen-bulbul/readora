from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
import shutil, os
from app.core.database import get_db
from app.services.user_service import UserService
from app.utils.jwt_handler import get_current_user

router = APIRouter(prefix="/users", tags=["Users"])

UPLOAD_DIR = "uploads/profiles"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload-profile")
def upload_profile_image(
    file: UploadFile = File(...), 
    user_id: int = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Invalid file type")

    file_path = f"{UPLOAD_DIR}/{user_id}_{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    service = UserService(db)
    updated_user = service.update_profile_image(user_id, file_path)
    
    return {"profile_image": updated_user.profile_image}
