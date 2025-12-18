from sqlalchemy.orm import Session, selectinload

from app.models.book import Book
from app.models.notification import Notification
from app.models.reading import Reading
from app.models.reading_like import ReadingLike
from app.schemas.reading_schema import ReadingCreate, ReadingUpdate


class ReadingService:
    def __init__(self, db: Session):
        self.db = db

    def create_reading(self, user_id: int, data: ReadingCreate):
        book = self.db.query(Book).filter(Book.id == data.book_id).first()
        if not book:
            raise ValueError("Book not found")

        reading = Reading(
            user_id=user_id,
            book_id=data.book_id,
            rating=data.rating,
            comment=data.comment,
            quote=data.quote,
        )
        self.db.add(reading)
        self.db.commit()
        return self.get_reading(reading.id)

    def list_readings(self):
        return (
            self.db.query(Reading)
            .options(selectinload(Reading.book).selectinload(Book.author))
            .order_by(Reading.created_at.desc())
            .all()
        )

    def list_readings_by_user(self, user_id: int):
        return (
            self.db.query(Reading)
            .options(selectinload(Reading.book).selectinload(Book.author))
            .filter(Reading.user_id == user_id)
            .order_by(Reading.created_at.desc())
            .all()
        )

    def get_reading(self, reading_id: int):
        return (
            self.db.query(Reading)
            .options(selectinload(Reading.book).selectinload(Book.author))
            .filter(Reading.id == reading_id)
            .first()
        )

    def update_reading(self, reading_id: int, user_id: int, data: ReadingUpdate):
        reading = self.db.query(Reading).filter(
            Reading.id == reading_id, Reading.user_id == user_id
        ).first()
        if not reading:
            return None
        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(reading, key, value)
        self.db.commit()
        return self.get_reading(reading.id)

    def delete_reading(self, reading_id: int, user_id: int):
        reading = self.db.query(Reading).filter(
            Reading.id == reading_id, Reading.user_id == user_id
        ).first()
        if not reading:
            return False
        self.db.delete(reading)
        self.db.commit()
        return True

    def like_reading(self, reading_id: int, user):
        reading = (
            self.db.query(Reading)
            .options(selectinload(Reading.book).selectinload(Book.author))
            .filter(Reading.id == reading_id)
            .first()
        )
        if not reading:
            return None

        existing = (
            self.db.query(ReadingLike)
            .filter(ReadingLike.reading_id == reading_id, ReadingLike.user_id == user.id)
            .first()
        )
        if existing:
            return reading

        new_like = ReadingLike(user_id=user.id, reading_id=reading_id)
        self.db.add(new_like)
        reading.likes += 1

        if reading.user_id != user.id:
            message = f"{user.username} okuma kaydını beğendi"
            notification = Notification(
                user_id=reading.user_id,
                message=message,
                reading_id=reading.id,
            )
            self.db.add(notification)

        self.db.commit()
        return self.get_reading(reading.id)
