from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.schemas.user_schema import (
    UserCreate,
    UserLogin,
    UserOut,
    UserPublic,
    UserUpdate,
)
from app.services.user_service import UserService
from app.core.database import get_db
from app.utils.jwt_handler import create_access_token, get_current_user
import os

router = APIRouter(prefix="/users", tags=["Users"])

# 🟢 Kullanıcı kayıt
@router.post("/register", response_model=UserOut)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    service = UserService(db)
    existing_user = service.get_user_by_email(user_data.email)
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = service.create_user(user_data)
    return user


# 🟢 Giriş (login)
@router.post("/login")
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    service = UserService(db)
    user = service.get_user_by_email(user_data.email)

    if not user or not service.verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = create_access_token({"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}


# 🟢 Şu anki kullanıcı bilgisi (profil)
@router.get("/me", response_model=UserOut)
def get_me(db: Session = Depends(get_db), user_id: int = Depends(get_current_user)):
    service = UserService(db)
    user = service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# 🟡 Profil bilgilerini güncelle (username, email vs.)
@router.put("/me", response_model=UserOut)
def update_me(user_data: UserUpdate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user)):
    service = UserService(db)
    updated_user = service.update_user(user_id, user_data)
    return updated_user


# 🟣 Profil fotoğrafı yükleme
UPLOAD_DIR = "uploads/profile_images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.put("/profile-image", response_model=UserOut)
def upload_profile_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user)
):
    """Profil fotoğrafı yükleme"""
    file_location = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_location, "wb") as buffer:
        buffer.write(file.file.read())

    service = UserService(db)
    user = service.update_profile_image(user_id, file_location)
    return user


@router.get("/search", response_model=list[UserPublic])
def search_users(query: str = "", db: Session = Depends(get_db)):
    service = UserService(db)
    return service.search_users(query)


@router.get("/{user_id}", response_model=UserOut)
def get_user_profile(user_id: int, db: Session = Depends(get_db)):
    service = UserService(db)
    user = service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
