from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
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
    current_user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Invalid file type")

    file_path = f"{UPLOAD_DIR}/{current_user_id}_{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    service = UserService(db)
    updated_user = service.update_profile_image(current_user_id, file_path)
    
    return {"profile_image": updated_user.profile_image}


@router.get("/profile-image/{user_id}")
def get_profile_image(user_id: int, db: Session = Depends(get_db)):
    from app.models.user import User
    service = UserService(db)
    user = db.db.query(User).filter(User.id == user_id).first()
    if not user or not user.profile_image:
        raise HTTPException(status_code=404, detail="Profile image not found")
    
    return FileResponse(user.profile_image)

# --- Tüm kullanıcıları listele (opsiyonel) ---
@router.get("/")
def list_users(db: Session = Depends(get_db)):
    service = UserService(db)
    users = db.query(service.__class__.__bases__[0]).all()  # User tablosu
    result = []
    for u in users:
        result.append({
            "id": u.id,
            "username": u.username,
            "email": u.email,
            "profile_image": u.profile_image
        })
    return result
