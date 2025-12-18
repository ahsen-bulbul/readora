from sqlalchemy.orm import Session
from app.models.book import Book
from app.models.notification import Notification
from app.models.review import Review
from app.schemas.review_schema import ReviewCreate

class ReviewService:
    def __init__(self, db: Session):
        self.db = db

    def create_review(self, current_user, review: ReviewCreate):
        db_review = Review(
            user_id=current_user.id,
            book_id=review.book_id,
            rating=review.rating,
            comment=review.comment
        )
        self.db.add(db_review)
        self.db.commit()
        self.db.refresh(db_review)

        book = self.db.query(Book).filter(Book.id == review.book_id).first()
        if book and book.author_id != current_user.id:
            message = f"{current_user.username} kitabına yorum yaptı"
            notification = Notification(
                user_id=book.author_id,
                message=message,
                book_id=book.id,
            )
            self.db.add(notification)
            self.db.commit()

        return db_review

    def get_reviews_by_book(self, book_id: int):
        return self.db.query(Review).filter(Review.book_id == book_id).all()
