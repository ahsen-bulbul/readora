from pydantic import BaseModel
from typing import Optional

class BookCreate(BaseModel):
    title: str
    author: str
    description: Optional[str] = None 

class BookOut(BaseModel):
    id: int
    title: str
    author: str
    description: Optional[str] = None 
    created_at: str

    class Config:
        orm_mode = True
