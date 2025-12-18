from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user_schema import UserCreate, UserUpdate
from passlib.context import CryptContext
from fastapi import HTTPException

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

class UserService:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_email(self, email: str):
        return self.db.query(User).filter(User.email == email).first()

    def get_user_by_username(self, username: str):
        return self.db.query(User).filter(User.username == username).first()

    def get_user_by_id(self, user_id: int):   # ✅ eksik fonksiyon eklendi
        return self.db.query(User).filter(User.id == user_id).first()

    def create_user(self, user_data: UserCreate):
        # Kullanıcı adı kontrolü
        existing_username = self.get_user_by_username(user_data.username)
        if existing_username:
            raise HTTPException(status_code=400, detail="Username already exists")

        # E-posta kontrolü
        existing_email = self.get_user_by_email(user_data.email)
        if existing_email:
            raise HTTPException(status_code=400, detail="Email already exists")

        # Şifre uzunluk kontrolü
        password = user_data.password
        if len(password.encode("utf-8")) > 72:
            raise HTTPException(
                status_code=400,
                detail="Password too long (must be <= 72 characters)"
            )

        hashed_pw = pwd_context.hash(password)
        role = (user_data.role or "reader").lower()
        if role not in {"reader", "author"}:
            raise HTTPException(status_code=400, detail="Invalid role")

        new_user = User(
            username=user_data.username,
            email=user_data.email,
            hashed_password=hashed_pw,
            role=role,
        )

        self.db.add(new_user)
        self.db.commit()
        self.db.refresh(new_user)
        return new_user

    def verify_password(self, plain_password, hashed_password):
        return pwd_context.verify(plain_password, hashed_password)

    def update_profile_image(self, user_id: int, path: str):
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        user.profile_image = path
        self.db.commit()
        self.db.refresh(user)
        return user
    
    def update_user(self, user_id: int, user_data: UserUpdate):
        user = self.get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        for key, value in user_data.dict(exclude_unset=True).items():
            setattr(user, key, value)

        self.db.commit()
        self.db.refresh(user)
        return user

    def search_users(self, query: str | None = None, limit: int = 20):
        users_query = self.db.query(User)
        if query:
            pattern = f"%{query}%"
            users_query = users_query.filter(User.username.ilike(pattern))
        return users_query.order_by(User.username).limit(limit).all()
