from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.schemas.user_schema import UserCreate, UserLogin, UserOut
from app.services.user_service import UserService
from app.core.database import get_db
from app.utils.jwt_handler import create_access_token, get_current_user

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
