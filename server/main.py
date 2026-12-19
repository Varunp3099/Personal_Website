from __future__ import annotations

import base64
import json
import os
import re
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Literal

import uvicorn
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from server.database import Base, SessionLocal, engine, get_db
from server.repository import append_message, load_portfolio, save_portfolio, utc_now_iso

PORT = int(os.getenv("PORT", "3001"))
HOST = os.getenv("HOST", "0.0.0.0")
PROJECT_ROOT = Path(__file__).resolve().parent.parent
PUBLIC_IMAGES_DIR = PROJECT_ROOT / "public" / "images"
LEGACY_JSON_FILE = Path(__file__).resolve().parent / "data" / "portfolio.json"

ALLOWED_IMAGE_MIME_TYPES: dict[str, str] = {
    "image/webp": "webp",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/gif": "gif",
}


def _init_db() -> None:
    Base.metadata.create_all(bind=engine)
    inspector = inspect(engine)
    if inspector.has_table("journey_entries"):
        cols = {col["name"] for col in inspector.get_columns("journey_entries")}
        with engine.begin() as conn:
            if "date_time" not in cols:
                conn.execute(
                    text(
                        "ALTER TABLE journey_entries ADD COLUMN date_time VARCHAR(64) NOT NULL DEFAULT ''"
                    )
                )
            if "end_date" not in cols:
                conn.execute(
                    text(
                        "ALTER TABLE journey_entries ADD COLUMN end_date VARCHAR(64) NOT NULL DEFAULT ''"
                    )
                )
            if "is_ongoing" not in cols:
                conn.execute(
                    text(
                        "ALTER TABLE journey_entries ADD COLUMN is_ongoing BOOLEAN NOT NULL DEFAULT FALSE"
                    )
                )
    if inspector.has_table("site_content"):
        sc_cols = {col["name"] for col in inspector.get_columns("site_content")}
        with engine.begin() as conn:
            if "achievements_label" not in sc_cols:
                conn.execute(
                    text(
                        "ALTER TABLE site_content ADD COLUMN achievements_label VARCHAR(255) NOT NULL DEFAULT ''"
                    )
                )
            if "achievements_heading" not in sc_cols:
                conn.execute(
                    text(
                        "ALTER TABLE site_content ADD COLUMN achievements_heading TEXT NOT NULL DEFAULT ''"
                    )
                )
            if "achievements_subtext" not in sc_cols:
                conn.execute(
                    text(
                        "ALTER TABLE site_content ADD COLUMN achievements_subtext TEXT NOT NULL DEFAULT ''"
                    )
                )
    if LEGACY_JSON_FILE.exists():
        with SessionLocal() as db:
            if load_portfolio(db) is None:
                legacy = json.loads(LEGACY_JSON_FILE.read_text(encoding="utf-8"))
                if isinstance(legacy, dict) and legacy.get("siteContent"):
                    save_portfolio(db, legacy)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        _init_db()
    except Exception as exc:
        print(f"[warning] PostgreSQL startup init skipped: {exc}")
    yield


app = FastAPI(title="Portfolio CMS API", version="2.0.0", lifespan=lifespan)

PUBLIC_IMAGES_DIR.mkdir(parents=True, exist_ok=True)
(PUBLIC_IMAGES_DIR / "profile").mkdir(parents=True, exist_ok=True)
(PUBLIC_IMAGES_DIR / "projects").mkdir(parents=True, exist_ok=True)
app.mount("/images", StaticFiles(directory=str(PUBLIC_IMAGES_DIR)), name="images")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "PUT", "POST", "OPTIONS"],
    allow_headers=["*"],
)


class ContactMessagePayload(BaseModel):
    id: str
    name: str
    email: str
    subject: str | None = "Portfolio Inquiry"
    message: str
    timestamp: str | None = None
    isRead: bool = False


class CreateMessageRequest(BaseModel):
    message: ContactMessagePayload
    fallbackData: dict[str, Any] | None = None


class ImageUploadRequest(BaseModel):
    category: Literal["profile", "projects"]
    dataUrl: str
    name: str | None = None


def _sanitize_stem(raw: str | None, fallback: str) -> str:
    if not raw:
        return fallback
    stem = Path(raw).stem.lower().strip()
    cleaned = re.sub(r"[^a-z0-9]+", "-", stem).strip("-")
    return cleaned[:48] if cleaned else fallback


@app.get("/api/health")
def health_check(db: Session = Depends(get_db)) -> dict[str, Any]:
    db_status = "connected"
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_status = "disconnected"
    return {"ok": True, "database": db_status, "timestamp": utc_now_iso()}


@app.get("/api/portfolio")
def get_portfolio(db: Session = Depends(get_db)) -> dict[str, Any]:
    data = load_portfolio(db)
    if data is None:
        return {"exists": False, "data": None}
    return {"exists": True, "data": data}


@app.put("/api/portfolio")
def put_portfolio(body: dict[str, Any], db: Session = Depends(get_db)) -> dict[str, Any]:
    if not isinstance(body.get("siteContent"), dict) or not isinstance(body.get("projects"), list):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid portfolio payload: siteContent and projects are required.",
        )
    saved = save_portfolio(db, body)
    return {"ok": True, "data": saved}


@app.post("/api/messages", status_code=status.HTTP_201_CREATED)
def post_message(body: CreateMessageRequest, db: Session = Depends(get_db)) -> dict[str, Any]:
    msg = body.message
    if not msg.name.strip() or not msg.email.strip() or not msg.message.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid contact message payload.",
        )

    updated = append_message(db, msg.model_dump(), body.fallbackData)
    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Portfolio store is not initialized yet.",
        )
    return {"ok": True, "data": updated}


@app.post("/api/upload-image", status_code=status.HTTP_201_CREATED)
def upload_image(body: ImageUploadRequest) -> dict[str, Any]:
    match = re.match(r"^data:(image/[a-zA-Z0-9.+-]+);base64,(.+)$", body.dataUrl.strip(), re.DOTALL)
    if not match:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image data URL.",
        )

    mime_type = match.group(1).lower()
    ext = ALLOWED_IMAGE_MIME_TYPES.get(mime_type)
    if not ext:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image format: {mime_type}",
        )

    try:
        image_bytes = base64.b64decode(match.group(2), validate=True)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid base64 image payload.",
        ) from exc

    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image exceeds 10 MB limit.",
        )

    target_dir = PUBLIC_IMAGES_DIR / body.category
    target_dir.mkdir(parents=True, exist_ok=True)

    default_stem = "portrait" if body.category == "profile" else "project"
    stem = _sanitize_stem(body.name, default_stem)
    filename = f"{stem}-{int(time.time() * 1000)}.{ext}"
    target_path = target_dir / filename
    target_path.write_bytes(image_bytes)

    return {
        "ok": True,
        "url": f"/images/{body.category}/{filename}",
        "path": f"public/images/{body.category}/{filename}",
        "filename": filename,
    }


if __name__ == "__main__":
    uvicorn.run("server.main:app", host=HOST, port=PORT, reload=True)
