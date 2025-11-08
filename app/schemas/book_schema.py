from datetime import datetime
from pydantic import BaseModel

class BookCreate(BaseModel):
    title: str
    author: str
    description: str | None = None

class BookOut(BaseModel):
    id: int
    title: str
    author: str
    description: str | None = None
    created_at: datetime

    class Config:
        orm_mode = True
