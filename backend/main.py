from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database import engine, Base, ensure_database_schema
from app.routers import events, host, participants, wishlist
import os

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    ensure_database_schema()
    yield

app = FastAPI(
    title="Secret Santa API",
    description="API for Secret Santa event management",
    version="1.0.0",
    lifespan=lifespan,
)

# FRONTEND_URL accetta una lista separata da virgole.
frontend_urls = os.getenv("FRONTEND_URL", "http://localhost:5173")
allowed_origins = [origin.strip() for origin in frontend_urls.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    # allow_origins non supporta i wildcard: le preview Vercel vanno via regex.
    allow_origin_regex=r"https://.*\.vercel\.app",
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
