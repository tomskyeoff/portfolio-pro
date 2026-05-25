import os
import logging
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI, APIRouter, HTTPException, status
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr
from typing import Optional

from brevo_service import brevo_service
from routes import router as content_router, set_db, UPLOAD_DIR
from seed import seed_all

ROOT_DIR = Path(__file__).parent
# Load .env only if present (dev/preview). On production env vars come from the platform.
_env_file = ROOT_DIR / '.env'
if _env_file.exists():
    load_dotenv(_env_file, override=False)

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)
logger = logging.getLogger(__name__)

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]
set_db(db)


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await seed_all(db)
    except Exception as e:
        logger.error("Seed failed: %s", e)
    yield
    client.close()


app = FastAPI(title="Studio SKYE API", lifespan=lifespan)

# API router with /api prefix
api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"message": "Studio SKYE API"}


# ----- Contact form (kept from previous step) ----- #
class ContactRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    subject: Optional[str] = Field(default="", max_length=200)
    projectType: Optional[str] = Field(default="", max_length=100)
    message: str = Field(..., min_length=10, max_length=5000)


class ContactResponse(BaseModel):
    success: bool
    message: str


@api_router.post("/contact", response_model=ContactResponse)
async def submit_contact(payload: ContactRequest):
    if not brevo_service.is_configured:
        logger.warning("Contact submission received but Brevo is not configured.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Le service d'envoi d'email n'est pas encore configuré. "
                "Merci de réessayer plus tard ou de nous écrire directement à "
                "lestudioskye@gmail.com."
            ),
        )

    ok_notify, err = await brevo_service.send_notification(
        name=payload.name,
        email=str(payload.email),
        subject=payload.subject or "",
        project_type=payload.projectType or "",
        message=payload.message,
    )
    if not ok_notify:
        if err == "auth":
            raise HTTPException(status_code=503, detail="Authentification email échouée. Merci de nous écrire à lestudioskye@gmail.com.")
        if err == "rate_limit":
            raise HTTPException(status_code=429, detail="Trop de demandes. Merci de réessayer dans un instant.")
        if err in ("timeout", "network"):
            raise HTTPException(status_code=504, detail="Service d'envoi indisponible. Merci de réessayer.")
        raise HTTPException(status_code=500, detail="Erreur inattendue lors de l'envoi. Merci de réessayer.")

    ok_conf, err_conf = await brevo_service.send_confirmation(
        name=payload.name,
        email=str(payload.email),
    )
    if not ok_conf:
        logger.warning("Confirmation email failed (non-blocking): %s", err_conf)

    return ContactResponse(
        success=True,
        message="Votre message a bien été envoyé. Nous revenons vers vous sous 48h.",
    )


# Include routers
app.include_router(api_router)
app.include_router(content_router)


# Serve uploaded files under /api/uploads/*
@app.get("/api/uploads/{filename}")
async def serve_upload(filename: str):
    safe = Path(filename).name
    dest = UPLOAD_DIR / safe
    if not dest.exists() or not dest.is_file():
        raise HTTPException(status_code=404, detail="Fichier introuvable")
    return FileResponse(str(dest))


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
