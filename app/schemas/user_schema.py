from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: str | None = Field(default=None, pattern="^(reader|author)$")


class UserLogin(BaseModel):
    email: EmailStr
    password: str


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
    role: str

    class Config:
        orm_mode = True


class UserPublic(BaseModel):
    id: int
    username: str
    profile_image: Optional[str] = None
    role: str

    class Config:
        orm_mode = True
