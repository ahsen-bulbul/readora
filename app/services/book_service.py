from sqlalchemy.orm import Session
from app.models.book import Book
from app.schemas.book_schema import BookCreate

class BookService:
    def __init__(self, db: Session):
        self.db = db

    # user_id parametresi eklendi
    def create_book(self, book_data: BookCreate, user_id: int):
        book = Book(**book_data.model_dump(), owner_id=user_id)
        self.db.add(book)
        self.db.commit()
        self.db.refresh(book)
        return book


    def list_books(self):
        return self.db.query(Book).all()
