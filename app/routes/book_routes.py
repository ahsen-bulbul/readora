from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.schemas.book_schema import BookCreate, BookOut
from app.services.book_service import BookService
from app.core.database import get_db
from app.utils.jwt_handler import get_current_user

router = APIRouter(prefix="/books", tags=["Books"])

@router.post("/", response_model=BookOut)
def create_book(book: BookCreate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user)):
    service = BookService(db)
    return service.create_book(book)

@router.get("/", response_model=List[BookOut])
def list_books(db: Session = Depends(get_db)):
    service = BookService(db)
    return service.list_books()
