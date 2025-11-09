from sqlalchemy.orm import Session, selectinload
from app.models.book import Book
from app.schemas.book_schema import BookCreate, BookUpdate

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
        return (
            self.db.query(Book)
            .options(selectinload(Book.owner))
            .order_by(Book.created_at.desc())
            .all()
        )

    def list_books_by_owner(self, owner_id: int):
        return (
            self.db.query(Book)
            .options(selectinload(Book.owner))
            .filter(Book.owner_id == owner_id)
            .order_by(Book.created_at.desc())
            .all()
        )

    def list_books_by_user(self, user_id: int):
        return self.list_books_by_owner(user_id)

    def get_book(self, book_id: int):
        return (
            self.db.query(Book)
            .options(selectinload(Book.owner))
            .filter(Book.id == book_id)
            .first()
        )

    def like_book(self, book_id: int):
        book = self.db.query(Book).filter(Book.id == book_id).first()
        if not book:
            return None
        book.likes += 1
        self.db.commit()
        self.db.refresh(book)
        return book

    def update_book(self, book_id: int, owner_id: int, data: BookUpdate):
        book = self.db.query(Book).filter(Book.id == book_id, Book.owner_id == owner_id).first()
        if not book:
            return None
        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(book, key, value)
        self.db.commit()
        self.db.refresh(book)
        return book

    def delete_book(self, book_id: int, owner_id: int):
        book = self.db.query(Book).filter(Book.id == book_id, Book.owner_id == owner_id).first()
        if not book:
            return False
        self.db.delete(book)
        self.db.commit()
        return True
