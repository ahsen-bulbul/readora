from sqlalchemy.orm import Session, selectinload

from app.models.book import Book
from app.models.book_like import BookLike
from app.models.notification import Notification
from app.schemas.book_schema import BookCreate, BookUpdate

class BookService:
    def __init__(self, db: Session):
        self.db = db

    # user_id parametresi eklendi
    def create_book(self, book_data: BookCreate, author_user):
        book = Book(
            title=book_data.title,
            description=book_data.description,
            rating=book_data.rating,
            owner_id=author_user.id,
            author_id=author_user.id,
        )
        self.db.add(book)
        self.db.commit()
        return self._book_with_relations(book.id)


    def list_books(self):
        return (
            self.db.query(Book)
            .options(selectinload(Book.owner), selectinload(Book.author))
            .order_by(Book.created_at.desc())
            .all()
        )

    def list_books_by_owner(self, owner_id: int):
        return (
            self.db.query(Book)
            .options(selectinload(Book.owner), selectinload(Book.author))
            .filter(Book.owner_id == owner_id)
            .order_by(Book.created_at.desc())
            .all()
        )

    def list_books_by_user(self, user_id: int):
        return self.list_books_by_owner(user_id)

    def get_book(self, book_id: int):
        return self._book_with_relations(book_id)

    def like_book(self, book_id: int, user):
        book = (
            self.db.query(Book)
            .options(selectinload(Book.owner), selectinload(Book.author))
            .filter(Book.id == book_id)
            .first()
        )
        if not book:
            return None

        existing_like = (
            self.db.query(BookLike)
            .filter(BookLike.book_id == book_id, BookLike.user_id == user.id)
            .first()
        )
        if existing_like:
            return book  # kullanıcı zaten beğenmiş, sayıyı artırma

        new_like = BookLike(book_id=book_id, user_id=user.id)
        self.db.add(new_like)
        book.likes += 1
        if book.author_id != user.id:
            message = f"{user.username} kitabını beğendi"
            notification = Notification(
                user_id=book.author_id,
                message=message,
                book_id=book.id,
            )
            self.db.add(notification)
        self.db.commit()
        return self._book_with_relations(book.id)

    def update_book(self, book_id: int, owner_id: int, data: BookUpdate):
        book = self.db.query(Book).filter(Book.id == book_id, Book.owner_id == owner_id).first()
        if not book:
            return None
        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(book, key, value)
        self.db.commit()
        return self._book_with_relations(book.id)

    def delete_book(self, book_id: int, owner_id: int):
        book = self.db.query(Book).filter(Book.id == book_id, Book.owner_id == owner_id).first()
        if not book:
            return False
        self.db.delete(book)
        self.db.commit()
        return True

    def _book_with_relations(self, book_id: int):
        return (
            self.db.query(Book)
            .options(selectinload(Book.owner), selectinload(Book.author))
            .filter(Book.id == book_id)
            .first()
        )
