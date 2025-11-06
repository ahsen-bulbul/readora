from pydantic import BaseModel
from typing import Optional

class ReviewCreate(BaseModel):
    book_id: int
    rating: int
    comment:Optional[str] = None 

class ReviewOut(BaseModel):
    id: int
    user_id: int
    book_id: int
    rating: int
    comment: Optional[str] = None 
    created_at: str

    class Config:
        orm_mode = True
