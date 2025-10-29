from fastapi import FastAPI
from app.core.database import Base, engine
from app.routes import user_routes

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Readora API", version="1.0")

app.include_router(user_routes.router)

@app.get("/")
def home():
    return {"message": "Welcome to Readora 📚"}

