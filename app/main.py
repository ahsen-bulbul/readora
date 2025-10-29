from fastapi import FastAPI
from app.core.database import Base, engine

# Modeller import edilirse tablolar oluşur
from app.models import user  # şimdilik sadece User

app = FastAPI(title="Readora API", version="1.0")

# Tabloları oluştur
Base.metadata.create_all(bind=engine)

@app.get("/")
def home():
    return {"message": "Welcome to Readora 📚"}
