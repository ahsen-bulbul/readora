from datetime import datetime
from pydantic import BaseModel

class BookCreate(BaseModel):
    title: str
    author: str
    description: str | None = None

class BookUpdate(BaseModel):
    title: str | None = None
    author: str | None = None
    description: str | None = None

class BookOut(BaseModel):
    id: int
    title: str
    author: str
    description: str | None = None
    owner_id: int
    owner_name: str | None = None
    likes: int
    created_at: datetime

    class Config:
        orm_mode = True
