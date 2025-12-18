from datetime import datetime
from pydantic import BaseModel

from app.schemas.book_schema import BookOut
from app.schemas.reading_schema import ReadingOut


class NotificationOut(BaseModel):
    id: int
    message: str
    is_read: bool
    created_at: datetime
    reading: ReadingOut | None = None
    book: BookOut | None = None

    class Config:
        orm_mode = True
