from sqlalchemy.orm import Session
from app.models.review import Review
from app.schemas.review_schema import ReviewCreate

class ReviewService:
    def __init__(self, db: Session):
        self.db = db

    def create_review(self, user_id: int, review: ReviewCreate):
        db_review = Review(
            user_id=user_id,
            book_id=review.book_id,
            rating=review.rating,
            comment=review.comment
        )
        self.db.add(db_review)
        self.db.commit()
        self.db.refresh(db_review)
        return db_review

    def get_reviews_by_book(self, book_id: int):
        return self.db.query(Review).filter(Review.book_id == book_id).all()
