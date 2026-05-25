"""Pydantic models for Studio SKYE API."""
from datetime import datetime
from typing import List, Optional
import uuid

from pydantic import BaseModel, EmailStr, Field


def gen_id() -> str:
    return str(uuid.uuid4())


# -------- Auth -------- #
class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class TokenResponse(BaseModel):
    token: str
    email: str


class ChangePasswordRequest(BaseModel):
    currentPassword: str = Field(..., min_length=1)
    newPassword: str = Field(..., min_length=8, max_length=128)


# -------- Studio Info -------- #
class StudioInfo(BaseModel):
    name: str = "STUDIO SKYE"
    tagline: str = "Studio de création visuelle"
    subtitle: str = "Direction artistique · Photographie · Vidéo · Graphisme"
    about: str = ""
    location: str = "FR — Disponible en déplacement"
    email: str = "lestudioskye@gmail.com"
    instagram: str = "https://www.instagram.com/le_studio_skye"
    founded: str = "2023"
    heroImage: Optional[str] = None


# -------- Service -------- #
class ServiceIn(BaseModel):
    code: str = Field(..., max_length=10)
    title: str = Field(..., min_length=1, max_length=60)
    desc: str = Field(..., min_length=1, max_length=500)
    order: int = 0


class Service(ServiceIn):
    id: str = Field(default_factory=gen_id)


# -------- Photo Category -------- #
class PhotoCategoryIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=40)
    order: int = 0


class PhotoCategory(PhotoCategoryIn):
    id: str = Field(default_factory=gen_id)


# -------- Photograph -------- #
class PhotographIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    src: str = Field(..., min_length=1)
    category: str = Field(..., min_length=1, max_length=40)
    project: str = Field(default="", max_length=200)
    appareil: str = Field(default="", max_length=100)
    objectif: str = Field(default="", max_length=100)
    iso: str = Field(default="", max_length=30)
    lut: str = Field(default="", max_length=80)
    order: int = 0


class Photograph(PhotographIn):
    id: str = Field(default_factory=gen_id)
    code: str = ""  # display code e.g. P01
    createdAt: datetime = Field(default_factory=datetime.utcnow)


# -------- Video -------- #
class VideoIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=140)
    platform: str = Field(..., pattern="^(YOUTUBE|INSTAGRAM)$")
    embed: str = Field(..., min_length=5)
    duration: str = Field(default="", max_length=10)
    year: str = Field(default="", max_length=10)
    client: str = Field(default="", max_length=100)
    thumbnail: str = Field(default="", max_length=1000)
    order: int = 0


class Video(VideoIn):
    id: str = Field(default_factory=gen_id)
    code: str = ""  # V01, V02 etc.
    createdAt: datetime = Field(default_factory=datetime.utcnow)


# -------- Graphic -------- #
class GraphicIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=140)
    src: str = Field(..., min_length=1)
    type: str = Field(default="", max_length=60)
    year: str = Field(default="", max_length=10)
    client: str = Field(default="", max_length=100)
    date: str = Field(default="", max_length=40)
    software: str = Field(default="", max_length=120)
    theme: str = Field(default="", max_length=80)
    description: str = Field(default="", max_length=5000)
    order: int = 0


class Graphic(GraphicIn):
    id: str = Field(default_factory=gen_id)
    code: str = ""  # G01, G02
    createdAt: datetime = Field(default_factory=datetime.utcnow)


# -------- Uploads -------- #
class UploadResponse(BaseModel):
    url: str
    filename: str
