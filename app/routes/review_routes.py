from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.schemas.review_schema import ReviewCreate, ReviewOut
from app.services.review_service import ReviewService
from app.core.database import get_db
from app.utils.jwt_handler import get_current_user
from typing import List

router = APIRouter(prefix="/reviews", tags=["Reviews"])

@router.post("/", response_model=ReviewOut)
def create_review(review: ReviewCreate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user)):
    service = ReviewService(db)
    return service.create_review(user_id, review)

@router.get("/book/{book_id}", response_model=List[ReviewOut])
def get_reviews(book_id: int, db: Session = Depends(get_db)):
    service = ReviewService(db)
    return service.get_reviews_by_book(book_id)
