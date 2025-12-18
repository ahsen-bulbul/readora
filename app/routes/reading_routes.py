from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.reading_schema import ReadingCreate, ReadingOut, ReadingUpdate
from app.services.reading_service import ReadingService
from app.utils.jwt_handler import get_current_user

router = APIRouter(prefix="/readings", tags=["Readings"])


@router.post("/", response_model=ReadingOut)
def create_reading(
    reading: ReadingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role not in {"reader", "author"}:
        raise HTTPException(status_code=403, detail="Only readers or authors can share readings")
    service = ReadingService(db)
    try:
        return service.create_reading(current_user.id, reading)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/", response_model=list[ReadingOut])
def list_readings(db: Session = Depends(get_db)):
    service = ReadingService(db)
    return service.list_readings()


@router.get("/mine", response_model=list[ReadingOut])
def list_my_readings(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    service = ReadingService(db)
    return service.list_readings_by_user(current_user.id)


@router.put("/{reading_id}", response_model=ReadingOut)
def update_reading(
    reading_id: int,
    reading_data: ReadingUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role not in {"reader", "author"}:
        raise HTTPException(status_code=403, detail="Only readers or authors can update readings")
    service = ReadingService(db)
    reading = service.update_reading(reading_id, current_user.id, reading_data)
    if not reading:
        raise HTTPException(status_code=404, detail="Reading not found or not authorized")
    return reading


@router.delete("/{reading_id}")
def delete_reading(
    reading_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role not in {"reader", "author"}:
        raise HTTPException(status_code=403, detail="Only readers or authors can delete readings")
    service = ReadingService(db)
    deleted = service.delete_reading(reading_id, current_user.id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Reading not found or not authorized")
    return {"detail": "Reading deleted"}


@router.post("/{reading_id}/like", response_model=ReadingOut)
def like_reading(
    reading_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    service = ReadingService(db)
    reading = service.like_reading(reading_id, current_user)
    if not reading:
        raise HTTPException(status_code=404, detail="Reading not found")
    return reading
