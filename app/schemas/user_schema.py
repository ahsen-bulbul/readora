from pydantic import BaseModel, EmailStr
from typing import Optional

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
    is_active: bool
    profile_image: Optional[str] = None  # <- burada değişiklik

    class Config:
        orm_mode = True


    class Config:
        orm_mode = True
