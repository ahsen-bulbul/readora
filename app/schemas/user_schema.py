from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    username: str
    email: str
    profile_image: str | None = None
    is_active: bool
    created_at: datetime
class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    profile_image: Optional[str] = None

class UserOut(BaseModel):
    id: int
    username: str
    email: EmailStr
    profile_image: Optional[str] = None
    is_active: bool
    created_at: datetime

    
    class Config:
        orm_mode = True
