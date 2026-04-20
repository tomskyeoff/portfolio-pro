from fastapi import FastAPI, APIRouter, HTTPException, status
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime

from brevo_service import brevo_service


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure logging early
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)
logger = logging.getLogger(__name__)

# MongoDB connection (kept for template compatibility, not used for contact)
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Studio SKYE API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class StatusCheckCreate(BaseModel):
    client_name: str


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    subject: Optional[str] = Field(default="", max_length=200)
    projectType: Optional[str] = Field(default="", max_length=100)
    message: str = Field(..., min_length=10, max_length=5000)


class ContactResponse(BaseModel):
    success: bool
    message: str


# Base routes
@api_router.get("/")
async def root():
    return {"message": "Studio SKYE API"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]


# -------- CONTACT FORM -------- #

@api_router.post("/contact", response_model=ContactResponse)
async def submit_contact(payload: ContactRequest):
    """Send contact form notification + auto-confirmation via Brevo."""
    # Graceful degradation when API key is not yet configured
    if not brevo_service.is_configured:
        logger.warning("Contact form submitted but Brevo is not configured yet.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Le service d'envoi d'email n'est pas encore configuré. "
                "Merci de réessayer plus tard ou de nous écrire directement à "
                "lestudioskye@gmail.com."
            ),
        )

    # 1) Notification to studio admin (primary, must succeed)
    ok_notify, err = await brevo_service.send_notification(
        name=payload.name,
        email=str(payload.email),
        subject=payload.subject or "",
        project_type=payload.projectType or "",
        message=payload.message,
    )

    if not ok_notify:
        # Map common errors to friendly messages / HTTP codes
        if err == "auth":
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Le service d'envoi d'email rencontre un problème d'authentification. Merci de nous écrire à lestudioskye@gmail.com.",
            )
        if err == "rate_limit":
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Trop de demandes pour le moment. Merci de réessayer dans quelques instants.",
            )
        if err in ("timeout", "network"):
            raise HTTPException(
                status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                detail="Le service d'envoi est momentanément indisponible. Merci de réessayer.",
            )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Une erreur inattendue est survenue lors de l'envoi. Merci de réessayer.",
        )

    # 2) Confirmation email to the visitor (non-blocking — log failure silently)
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


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
# (already configured above)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
