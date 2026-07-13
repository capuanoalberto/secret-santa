from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database import engine, Base
from app.routers import events, host, participants, wishlist
import os

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(
    title="Secret Santa API",
    description="API for Secret Santa event management",
    version="1.0.0",
    lifespan=lifespan,
)

frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(events.router, prefix="/api/events", tags=["events"])
app.include_router(host.router, prefix="/api/host", tags=["host"])
app.include_router(participants.router, prefix="/api/me", tags=["participants"])
app.include_router(wishlist.router, prefix="/api/me", tags=["wishlist"])

@app.get("/api/health")
def health():
    return {"status": "ok"}
