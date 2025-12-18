from sqlalchemy.orm import Session, selectinload

from app.models.book import Book
from app.models.notification import Notification
from app.models.reading import Reading


class NotificationService:
    def __init__(self, db: Session):
        self.db = db

    def list_notifications(self, user_id: int):
        return (
            self.db.query(Notification)
            .options(
                selectinload(Notification.reading)
                .selectinload(Reading.book)
                .selectinload(Book.author)
            )
            .filter(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
            .all()
        )

    def mark_as_read(self, notification_id: int, user_id: int):
        notification = (
            self.db.query(Notification)
            .options(
                selectinload(Notification.reading)
                .selectinload(Reading.book)
                .selectinload(Book.author)
            )
            .filter(Notification.id == notification_id, Notification.user_id == user_id)
            .first()
        )
        if not notification:
            return None
        notification.is_read = True
        self.db.commit()
        self.db.refresh(notification)
        return notification
