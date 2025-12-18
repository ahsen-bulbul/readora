from sqlalchemy import Column, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import relationship

from app.core.database import Base


class ReadingLike(Base):
    __tablename__ = "reading_likes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reading_id = Column(Integer, ForeignKey("readings.id"), nullable=False)

    user = relationship("User")
    reading = relationship("Reading", back_populates="likes_rel")

    __table_args__ = (
        UniqueConstraint("user_id", "reading_id", name="uq_reading_like_user_reading"),
    )
