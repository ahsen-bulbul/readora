from pydantic import BaseModel

class ReviewCreate(BaseModel):
    book_id: int
    rating: int
    comment: str | None = None

class ReviewOut(BaseModel):
    id: int
    user_id: int
    book_id: int
    rating: int
    comment: str | None = None
    created_at: str

    class Config:
        orm_mode = True
