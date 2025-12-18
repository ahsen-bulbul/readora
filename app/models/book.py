from datetime import datetime

from sqlalchemy import Column, ForeignKey, Integer, String, Text, TIMESTAMP
from sqlalchemy.orm import relationship

from app.core.database import Base


class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    description = Column(Text, nullable=True)
    rating = Column(Integer, nullable=False, default=5)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    likes = Column(Integer, default=0, nullable=False)

    # 👇 Hangi kullanıcı eklemiş (Foreign Key ile ilişki)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    owner = relationship(
        "User",
        back_populates="books",
        foreign_keys=[owner_id],
    )
    author = relationship(
        "User",
        back_populates="authored_books",
        foreign_keys=[author_id],
    )
    readings = relationship("Reading", back_populates="book", cascade="all, delete-orphan")

    @property
    def owner_name(self):
        return self.owner.username if self.owner else None

    @property
    def author_name(self):
        return self.author.username if self.author else None
