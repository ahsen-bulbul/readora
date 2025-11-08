from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.schemas.book_schema import BookCreate, BookOut
from app.services.book_service import BookService
from app.core.database import get_db
from app.utils.jwt_handler import get_current_user

router = APIRouter(prefix="/books", tags=["Books"])
@router.post("/", response_model=BookOut)
def create_book(
    book: BookCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # user_id yerine current_user
):
    service = BookService(db)
    return service.create_book(book, current_user)
  # id alanını gönder


@router.get("/", response_model=list[BookOut])
def list_books(db: Session = Depends(get_db)):
    service = BookService(db)
    return service.list_books()

@router.get("/ping")
def ping():
    return {"ping": "pong"}
