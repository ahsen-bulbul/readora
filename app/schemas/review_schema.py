from datetime import datetime
from pydantic import BaseModel, Field

class ReviewCreate(BaseModel):
    book_id: int
    # 1–5 arası puan zorunluluğu (veritabanı ile uyumlu)
    rating: int = Field(..., ge=1, le=5)
    comment: str | None = None


class ReviewOut(BaseModel):
    id: int
    user_id: int
    book_id: int
    rating: int
    comment: str | None = None
    created_at: datetime

    class Config:
        orm_mode = True
