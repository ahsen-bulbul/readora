from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Router’lar
from app.routes.user_routes import router as user_router
from app.routes.book_routes import router as book_router
from app.routes.review_routes import router as review_router

# DB
from app.core.database import Base, engine

# Tabloları oluştur
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Readora API")

# CORS (frontend’den istekler için)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # istersen sadece frontend URL ekleyebilirsin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Router’ları ekle
app.include_router(user_router)
app.include_router(book_router)
app.include_router(review_router)

@app.get("/")
def root():
    return {"message": "Welcome to Readora API!"}
