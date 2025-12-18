from sqlalchemy import Column, Integer, ForeignKey, UniqueConstraint
from app.core.database import Base


class BookLike(Base):
    __tablename__ = "book_likes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    book_id = Column(Integer, ForeignKey("books.id"), nullable=False)

    __table_args__ = (UniqueConstraint("user_id", "book_id", name="uq_book_like_user_book"),)
