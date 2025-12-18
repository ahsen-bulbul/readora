from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.schemas.book_schema import BookCreate, BookOut, BookUpdate
from app.services.book_service import BookService
from app.core.database import get_db
from app.utils.jwt_handler import get_current_user

router = APIRouter(prefix="/books", tags=["Books"])
@router.post("/", response_model=BookOut)
def create_book(
    book: BookCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "author":
        raise HTTPException(status_code=403, detail="Only authors can add books")
    service = BookService(db)
    return service.create_book(book, current_user)

@router.get("/", response_model=list[BookOut])
def list_books(db: Session = Depends(get_db)):
    service = BookService(db)
    return service.list_books()

@router.get("/mine", response_model=list[BookOut])
def list_my_books(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    service = BookService(db)
    return service.list_books_by_owner(current_user.id)


@router.get("/user/{user_id}", response_model=list[BookOut])
def list_books_for_user(user_id: int, db: Session = Depends(get_db)):
    service = BookService(db)
    return service.list_books_by_owner(user_id)

@router.get("/{book_id}", response_model=BookOut)
def get_book(book_id: int, db: Session = Depends(get_db)):
    service = BookService(db)
    book = service.get_book(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@router.post("/{book_id}/like", response_model=BookOut)
def like_book(
    book_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    service = BookService(db)
    book = service.like_book(book_id, current_user)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@router.put("/{book_id}", response_model=BookOut)
def update_book(
    book_id: int,
    book_data: BookUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    service = BookService(db)
    book = service.update_book(book_id, current_user.id, book_data)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found or not authorized")
    return book


@router.delete("/{book_id}")
def delete_book(
    book_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    service = BookService(db)
    deleted = service.delete_book(book_id, current_user.id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Book not found or not authorized")
    return {"detail": "Book deleted"}

@router.get("/ping")
def ping():
    return {"ping": "pong"}
