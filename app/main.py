from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.book_routes import router as book_router
from app.routes.notification_routes import router as notification_router
from app.routes.reading_routes import router as reading_router
from app.routes.review_routes import router as review_router
from app.routes.user_routes import router as user_router

from app.core.database import Base, engine

from fastapi.staticfiles import StaticFiles



Base.metadata.create_all(bind=engine)

app = FastAPI(title="Readora API")

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(user_router)
app.include_router(book_router)
app.include_router(review_router)
app.include_router(reading_router)
app.include_router(notification_router)

@app.get("/")
def root():
    return {"message": "Welcome to Readora API!"}
