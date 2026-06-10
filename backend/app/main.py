import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import engine, Base
from app.models import *  # noqa: ensure models are loaded
from app.routers import properties, slots, appliances, maintenance, photos, repairs
from app.routers.settings import router as settings_router
from app.routers.documents import router as documents_router
from app.routers.dashboard import router as dashboard_router

os.makedirs(settings.photos_dir, exist_ok=True)
os.makedirs(settings.documents_dir, exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:80"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/files/photos", StaticFiles(directory=settings.photos_dir), name="photos")
app.mount("/files/documents", StaticFiles(directory=settings.documents_dir), name="documents")

app.include_router(properties.router)
app.include_router(slots.router)
app.include_router(appliances.router)
app.include_router(maintenance.router)
app.include_router(photos.router)
app.include_router(repairs.router)
app.include_router(settings_router)
app.include_router(documents_router)
app.include_router(dashboard_router)
