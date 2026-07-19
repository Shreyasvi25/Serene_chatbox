from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from database import engine
from models import Base
from routers.auth import router as auth_router
from routers.chat import router as chat_router
from routers.mood import router as mood_router
import os

load_dotenv()

# Create all DB tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Serene — Mental Health Chat API",
    version="1.0.0",
    description="AI-powered mental health support companion backend"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(mood_router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "Serene Mental Health API"}
