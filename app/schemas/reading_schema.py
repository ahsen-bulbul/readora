from datetime import datetime
from pydantic import BaseModel, Field

from app.schemas.book_schema import BookOut


class ReadingCreate(BaseModel):
    book_id: int
    rating: int = Field(..., ge=1, le=5)
    comment: str | None = None
    quote: str | None = None


class ReadingUpdate(BaseModel):
    rating: int | None = Field(default=None, ge=1, le=5)
    comment: str | None = None
    quote: str | None = None


class ReadingOut(BaseModel):
    id: int
    user_id: int
    book_id: int
    rating: int
    comment: str | None = None
    quote: str | None = None
    likes: int
    created_at: datetime
    book: BookOut | None = None

    class Config:
        orm_mode = True
