from sqlalchemy import Column, Integer, String, Boolean, TIMESTAMP
from sqlalchemy.orm import relationship
from app.core.database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    profile_image = Column(String(255), nullable=True)  # Fotoğraf yolu
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    role = Column(String(20), nullable=False, default="reader")

    # 👇 Kullanıcının eklediği kitaplarla ilişki
    books = relationship(
        "Book",
        back_populates="owner",
        foreign_keys="Book.owner_id",
    )
    authored_books = relationship(
        "Book",
        back_populates="author",
        foreign_keys="Book.author_id",
    )
    readings = relationship(
        "Reading",
        back_populates="user",
        foreign_keys="Reading.user_id",
        cascade="all, delete-orphan",
    )
    notifications = relationship(
        "Notification",
        back_populates="user",
        cascade="all, delete-orphan",
    )
