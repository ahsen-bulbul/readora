from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base
from datetime import datetime

class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    author = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    likes = Column(Integer, default=0, nullable=False)

    # 👇 Hangi kullanıcı eklemiş (Foreign Key ile ilişki)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # (isteğe bağlı) İlişki nesnesi: user.books ile erişim sağlanabilir
    owner = relationship("User", back_populates="books")

    @property
    def owner_name(self):
        return self.owner.username if self.owner else None
