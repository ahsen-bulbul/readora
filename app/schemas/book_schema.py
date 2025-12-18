from datetime import datetime
from pydantic import BaseModel, Field

from app.schemas.user_schema import UserPublic


class BookCreate(BaseModel):
    title: str
    description: str | None = None
    rating: int = Field(..., ge=1, le=5)


class BookUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    rating: int | None = Field(default=None, ge=1, le=5)


class BookOut(BaseModel):
    id: int
    title: str
    author_id: int
    author: UserPublic | None = None
    description: str | None = None
    rating: int
    owner_id: int
    owner_name: str | None = None
    author_name: str | None = None
    likes: int
    created_at: datetime

    class Config:
        orm_mode = True
