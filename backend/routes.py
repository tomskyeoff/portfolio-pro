"""All public + admin routes for Studio SKYE."""
import os
import uuid
import logging
import mimetypes
from datetime import datetime
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv

# Load env from local .env only if present (preview/dev).
# On production (Emergent native), env vars are injected by the platform — do not override them.
_env_file = Path(__file__).parent / ".env"
if _env_file.exists():
    load_dotenv(_env_file, override=False)

import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from auth import (
    create_access_token,
    hash_password,
    require_admin,
    verify_password,
)
from models import (
    ChangePasswordRequest,
    Graphic,
    GraphicIn,
    LoginRequest,
    PhotoCategory,
    PhotoCategoryIn,
    Photograph,
    PhotographIn,
    Service,
    ServiceIn,
    StudioInfo,
    TokenResponse,
    UploadResponse,
    Video,
    VideoIn,
)

logger = logging.getLogger(__name__)

UPLOAD_DIR = Path(os.environ.get("UPLOAD_DIR", "/app/backend/uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
ALLOWED_IMG = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10MB

# Configure Cloudinary (skipped if env vars missing → fallback to local disk)
CLOUDINARY_CLOUD_NAME = os.environ.get("CLOUDINARY_CLOUD_NAME", "").strip()
CLOUDINARY_API_KEY = os.environ.get("CLOUDINARY_API_KEY", "").strip()
CLOUDINARY_API_SECRET = os.environ.get("CLOUDINARY_API_SECRET", "").strip()
CLOUDINARY_FOLDER = os.environ.get("CLOUDINARY_FOLDER", "studio-skye").strip()
CLOUDINARY_ENABLED = bool(CLOUDINARY_CLOUD_NAME and CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET)
if CLOUDINARY_ENABLED:
    cloudinary.config(
        cloud_name=CLOUDINARY_CLOUD_NAME,
        api_key=CLOUDINARY_API_KEY,
        api_secret=CLOUDINARY_API_SECRET,
        secure=True,
    )
    logger.info("Cloudinary configured (cloud=%s, folder=%s)", CLOUDINARY_CLOUD_NAME, CLOUDINARY_FOLDER)
else:
    logger.warning("Cloudinary not configured — using local disk storage at %s", UPLOAD_DIR)

router = APIRouter(prefix="/api")


def _clean_doc(doc: dict) -> dict:
    if doc and "_id" in doc:
        doc["id"] = doc.pop("_id")
    return doc


def _clean_docs(docs: list) -> list:
    return [_clean_doc(d) for d in docs]


# Access to the shared db is injected via dependency from server.py
# (we use module-level `db` set by server.py at startup)
_db = {"conn": None}


def set_db(db) -> None:
    _db["conn"] = db


def get_db():
    return _db["conn"]


# ============ PUBLIC ROUTES ============ #

@router.get("/studio")
async def get_studio():
    db = get_db()
    doc = await db.studio.find_one({"_id": "main"})
    if not doc:
        return {}
    doc.pop("_id", None)
    return doc


@router.get("/services")
async def list_services():
    db = get_db()
    docs = await db.services.find().sort("order", 1).to_list(1000)
    return _clean_docs(docs)


@router.get("/photo-categories")
async def list_photo_categories():
    db = get_db()
    docs = await db.photo_categories.find().sort("order", 1).to_list(1000)
    return _clean_docs(docs)


@router.get("/photographs")
async def list_photographs():
    db = get_db()
    docs = await db.photographs.find().sort("createdAt", -1).to_list(1000)
    return _clean_docs(docs)


@router.get("/videos")
async def list_videos():
    db = get_db()
    docs = await db.videos.find().sort("createdAt", -1).to_list(1000)
    return _clean_docs(docs)


@router.get("/graphics")
async def list_graphics():
    db = get_db()
    docs = await db.graphics.find().sort("createdAt", -1).to_list(1000)
    return _clean_docs(docs)


@router.get("/graphics/{gid}")
async def get_graphic(gid: str):
    db = get_db()
    doc = await db.graphics.find_one({"_id": gid})
    if not doc:
        raise HTTPException(status_code=404, detail="Projet introuvable.")
    return _clean_doc(doc)


# ============ AUTH ============ #

@router.post("/admin/login", response_model=TokenResponse)
async def admin_login(payload: LoginRequest):
    db = get_db()
    user = await db.admin_user.find_one({"_id": "admin"})
    if not user:
        raise HTTPException(status_code=500, detail="Administrateur non initialisé.")
    if str(payload.email).lower() != str(user["email"]).lower():
        raise HTTPException(status_code=401, detail="Identifiants invalides.")
    if not verify_password(payload.password, user["passwordHash"]):
        raise HTTPException(status_code=401, detail="Identifiants invalides.")
    token = create_access_token(user["email"])
    return TokenResponse(token=token, email=user["email"])


@router.get("/admin/me")
async def admin_me(email: str = Depends(require_admin)):
    return {"email": email}


@router.post("/admin/change-password")
async def admin_change_password(
    payload: ChangePasswordRequest, email: str = Depends(require_admin)
):
    db = get_db()
    user = await db.admin_user.find_one({"_id": "admin"})
    if not user or not verify_password(payload.currentPassword, user["passwordHash"]):
        raise HTTPException(status_code=400, detail="Mot de passe actuel incorrect.")
    await db.admin_user.update_one(
        {"_id": "admin"},
        {"$set": {"passwordHash": hash_password(payload.newPassword)}},
    )
    return {"success": True, "message": "Mot de passe mis à jour."}


# ============ ADMIN: STUDIO ============ #

@router.put("/admin/studio")
async def update_studio(info: StudioInfo, email: str = Depends(require_admin)):
    db = get_db()
    data = info.dict()
    await db.studio.update_one({"_id": "main"}, {"$set": data}, upsert=True)
    return data


# ============ ADMIN: SERVICES ============ #

@router.post("/admin/services", response_model=Service)
async def create_service(payload: ServiceIn, email: str = Depends(require_admin)):
    db = get_db()
    svc = Service(**payload.dict())
    doc = svc.dict()
    doc["_id"] = doc.pop("id")
    await db.services.insert_one(doc)
    return svc


@router.put("/admin/services/{sid}", response_model=Service)
async def update_service(sid: str, payload: ServiceIn, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.services.update_one({"_id": sid}, {"$set": payload.dict()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Service introuvable.")
    doc = await db.services.find_one({"_id": sid})
    return Service(**{**doc, "id": doc["_id"]})


@router.delete("/admin/services/{sid}")
async def delete_service(sid: str, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.services.delete_one({"_id": sid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Service introuvable.")
    return {"success": True}


# ============ ADMIN: PHOTO CATEGORIES ============ #

@router.post("/admin/photo-categories", response_model=PhotoCategory)
async def create_photo_category(payload: PhotoCategoryIn, email: str = Depends(require_admin)):
    db = get_db()
    c = PhotoCategory(**payload.dict())
    doc = c.dict()
    doc["_id"] = doc.pop("id")
    await db.photo_categories.insert_one(doc)
    return c


@router.put("/admin/photo-categories/{cid}", response_model=PhotoCategory)
async def update_photo_category(cid: str, payload: PhotoCategoryIn, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.photo_categories.update_one({"_id": cid}, {"$set": payload.dict()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Catégorie introuvable.")
    doc = await db.photo_categories.find_one({"_id": cid})
    return PhotoCategory(**{**doc, "id": doc["_id"]})


@router.delete("/admin/photo-categories/{cid}")
async def delete_photo_category(cid: str, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.photo_categories.delete_one({"_id": cid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Catégorie introuvable.")
    return {"success": True}


# ============ ADMIN: PHOTOGRAPHS ============ #

async def _next_code(db, collection: str, prefix: str) -> str:
    last = await db[collection].find({}).sort("code", -1).limit(1).to_list(1)
    if not last:
        return f"{prefix}01"
    try:
        n = int((last[0].get("code") or f"{prefix}00")[1:]) + 1
    except Exception:
        n = await db[collection].count_documents({}) + 1
    return f"{prefix}{n:02d}"


@router.post("/admin/photographs", response_model=Photograph)
async def create_photograph(payload: PhotographIn, email: str = Depends(require_admin)):
    db = get_db()
    p = Photograph(**payload.dict())
    p.code = await _next_code(db, "photographs", "P")
    doc = p.dict()
    doc["_id"] = doc.pop("id")
    await db.photographs.insert_one(doc)
    return p


@router.put("/admin/photographs/{pid}", response_model=Photograph)
async def update_photograph(pid: str, payload: PhotographIn, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.photographs.update_one({"_id": pid}, {"$set": payload.dict()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Photographie introuvable.")
    doc = await db.photographs.find_one({"_id": pid})
    return Photograph(**{**doc, "id": doc["_id"]})


@router.delete("/admin/photographs/{pid}")
async def delete_photograph(pid: str, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.photographs.delete_one({"_id": pid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Photographie introuvable.")
    return {"success": True}


# ============ ADMIN: VIDEOS ============ #

@router.post("/admin/videos", response_model=Video)
async def create_video(payload: VideoIn, email: str = Depends(require_admin)):
    db = get_db()
    v = Video(**payload.dict())
    v.code = await _next_code(db, "videos", "V")
    doc = v.dict()
    doc["_id"] = doc.pop("id")
    await db.videos.insert_one(doc)
    return v


@router.put("/admin/videos/{vid}", response_model=Video)
async def update_video(vid: str, payload: VideoIn, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.videos.update_one({"_id": vid}, {"$set": payload.dict()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Vidéo introuvable.")
    doc = await db.videos.find_one({"_id": vid})
    return Video(**{**doc, "id": doc["_id"]})


@router.delete("/admin/videos/{vid}")
async def delete_video(vid: str, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.videos.delete_one({"_id": vid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Vidéo introuvable.")
    return {"success": True}


# ============ ADMIN: GRAPHICS ============ #

@router.post("/admin/graphics", response_model=Graphic)
async def create_graphic(payload: GraphicIn, email: str = Depends(require_admin)):
    db = get_db()
    g = Graphic(**payload.dict())
    g.code = await _next_code(db, "graphics", "G")
    doc = g.dict()
    doc["_id"] = doc.pop("id")
    await db.graphics.insert_one(doc)
    return g


@router.put("/admin/graphics/{gid}", response_model=Graphic)
async def update_graphic(gid: str, payload: GraphicIn, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.graphics.update_one({"_id": gid}, {"$set": payload.dict()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Projet introuvable.")
    doc = await db.graphics.find_one({"_id": gid})
    return Graphic(**{**doc, "id": doc["_id"]})


@router.delete("/admin/graphics/{gid}")
async def delete_graphic(gid: str, email: str = Depends(require_admin)):
    db = get_db()
    res = await db.graphics.delete_one({"_id": gid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Projet introuvable.")
    return {"success": True}


# ============ ADMIN: UPLOAD ============ #

@router.post("/admin/upload", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...), email: str = Depends(require_admin)):
    orig_name = file.filename or "upload"
    ext = Path(orig_name).suffix.lower()
    if ext not in ALLOWED_IMG:
        raise HTTPException(
            status_code=400,
            detail=f"Format non supporté. Formats acceptés : {', '.join(sorted(ALLOWED_IMG))}",
        )
    content = await file.read()
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Fichier trop volumineux (max 10 Mo).")

    # --- Cloudinary upload (preferred) --- #
    if CLOUDINARY_ENABLED:
        try:
            result = cloudinary.uploader.upload(
                content,
                folder=CLOUDINARY_FOLDER,
                resource_type="image",
                use_filename=False,
                unique_filename=True,
                overwrite=False,
            )
            url = result.get("secure_url") or result.get("url")
            public_id = result.get("public_id", "")
            if not url:
                raise RuntimeError("Cloudinary upload returned no URL")
            return UploadResponse(url=url, filename=public_id)
        except Exception as e:
            logger.exception("Cloudinary upload failed, falling back to local: %s", e)
            # Fall through to local storage

    # --- Local fallback (only if Cloudinary disabled or failed) --- #
    unique = f"{datetime.utcnow().strftime('%Y%m%d%H%M%S')}-{uuid.uuid4().hex[:8]}{ext}"
    dest = UPLOAD_DIR / unique
    with open(dest, "wb") as f:
        f.write(content)
    url = f"/api/uploads/{unique}"
    return UploadResponse(url=url, filename=unique)


@router.delete("/admin/uploads/{name}")
async def delete_upload(name: str, email: str = Depends(require_admin)):
    # Local file deletion only (Cloudinary cleanup is manual or future feature)
    safe = Path(name).name
    dest = UPLOAD_DIR / safe
    if not dest.exists() or not dest.is_file():
        raise HTTPException(status_code=404, detail="Fichier introuvable.")
    try:
        dest.unlink()
    except Exception:
        raise HTTPException(status_code=500, detail="Suppression impossible.")
    return {"success": True}
