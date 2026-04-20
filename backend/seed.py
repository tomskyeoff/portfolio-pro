"""Seed MongoDB with initial Studio SKYE content and admin user."""
import os
import logging
from datetime import datetime

from auth import hash_password

logger = logging.getLogger(__name__)


async def seed_admin(db) -> None:
    """Create admin user if none exists."""
    existing = await db.admin_user.find_one({"_id": "admin"})
    if existing:
        return
    email = os.environ.get("ADMIN_EMAIL", "admin@example.com")
    password = os.environ.get("ADMIN_PASSWORD", "changeme")
    await db.admin_user.insert_one({
        "_id": "admin",
        "email": email,
        "passwordHash": hash_password(password),
        "createdAt": datetime.utcnow(),
    })
    logger.info("Admin user seeded: %s", email)


async def seed_studio(db) -> None:
    existing = await db.studio.find_one({"_id": "main"})
    if existing:
        return
    await db.studio.insert_one({
        "_id": "main",
        "name": "STUDIO SKYE",
        "tagline": "Studio de création visuelle",
        "subtitle": "Direction artistique · Photographie · Vidéo · Graphisme",
        "about": (
            "Studio SKYE est un studio indépendant dédié à la création d'images. "
            "Nous explorons la lumière, le contraste et le silence pour composer "
            "des univers cinématographiques, nocturnes et immersifs. Chaque projet "
            "est pensé comme une scène : une intention, un cadre, une émotion."
        ),
        "location": "FR — Disponible en déplacement",
        "email": "lestudioskye@gmail.com",
        "instagram": "https://www.instagram.com/le_studio_skye",
        "founded": "2023",
        "heroImage": "https://images.unsplash.com/photo-1725288453683-3d3a6ec420ec",
    })


async def seed_services(db) -> None:
    if await db.services.count_documents({}) > 0:
        return
    items = [
        {"code": "001", "title": "PHOTOGRAPHIE", "desc": "Portraits, éditorial, clips de marque. Composition soignée, traitement cinématographique.", "order": 0},
        {"code": "002", "title": "VIDÉO", "desc": "Réalisation, montage, étalonnage. Formats courts, clips, reels, capsules.", "order": 1},
        {"code": "003", "title": "GRAPHISME", "desc": "Identité, affiches, éditions. Typographie rigoureuse, mise en page maîtrisée.", "order": 2},
        {"code": "004", "title": "DIRECTION", "desc": "Direction artistique globale, concept, moodboard, supervision de tournage.", "order": 3},
    ]
    import uuid
    for item in items:
        item["_id"] = str(uuid.uuid4())
    await db.services.insert_many(items)


async def seed_categories(db) -> None:
    if await db.photo_categories.count_documents({}) > 0:
        return
    import uuid
    names = ["Portrait", "Éditorial", "Street", "Architecture", "Reportage"]
    docs = [{"_id": str(uuid.uuid4()), "name": n, "order": i} for i, n in enumerate(names)]
    await db.photo_categories.insert_many(docs)


async def seed_photographs(db) -> None:
    if await db.photographs.count_documents({}) > 0:
        return
    import uuid
    data = [
        ("Amber Glow", "https://images.unsplash.com/photo-1725288453683-3d3a6ec420ec", "Portrait", "Ember — Série Portrait", "Sony A7 IV", "85mm f/1.4 GM", "800", "Kodak 2383 — Warm"),
        ("Crimson Silhouette", "https://images.pexels.com/photos/33555951/pexels-photo-33555951.jpeg", "Éditorial", "Magazine Noir — #04", "Sony A7 IV", "50mm f/1.2 GM", "1600", "Fuji 3513 — Night"),
        ("Upward", "https://images.pexels.com/photos/36632592/pexels-photo-36632592.png", "Portrait", "Studio Session — 01", "Canon R5", "35mm f/1.8", "400", "Arri LogC — Neutral"),
        ("Hidden", "https://images.unsplash.com/photo-1669800324761-18828b1d0e0b", "Portrait", "Silence — Série", "Sony A7 IV", "85mm f/1.4 GM", "1250", "Teal & Orange — Soft"),
        ("Neon Wall", "https://images.unsplash.com/photo-1655203297304-496284ac52f2", "Street", "Nihon — Carnet", "Fujifilm X-T5", "23mm f/2", "3200", "Fuji Eterna — Night"),
        ("Emerald Building", "https://images.unsplash.com/photo-1654257757926-85e829c7dd00", "Architecture", "Urban Frames", "Sony A7 IV", "24-70mm f/2.8 GM", "640", "Cinetone — Cold"),
        ("Signs", "https://images.unsplash.com/photo-1656767982456-85b96693bbd3", "Street", "Nihon — Carnet", "Fujifilm X-T5", "35mm f/1.4", "2500", "Classic Neg — Bold"),
        ("Backdrop", "https://images.unsplash.com/photo-1713336677521-a7caec235ecc", "Éditorial", "Campagne Ambre", "Sony A7 IV", "50mm f/1.4", "1000", "Kodak 2383 — Warm"),
        ("Two", "https://images.unsplash.com/photo-1740752259821-a2a999ecd816", "Reportage", "Documentaire — BXL", "Leica Q2", "28mm f/1.7", "1600", "B&W — Contrast"),
        ("Dramatic", "https://images.pexels.com/photos/15807633/pexels-photo-15807633.png", "Portrait", "Studio Session — 02", "Canon R5", "85mm f/1.2", "500", "Cinema Standard"),
        ("Dark Room", "https://images.unsplash.com/photo-1652465998157-aecdbbcebfc6", "Portrait", "Silence — Série", "Sony A7 IV", "35mm f/1.4 GM", "2000", "Moody Amber"),
        ("Green Light", "https://images.pexels.com/photos/36668710/pexels-photo-36668710.jpeg", "Éditorial", "Néon — Éditorial", "Sony A7 IV", "50mm f/1.2 GM", "1600", "Fuji 3513 — Night"),
    ]
    docs = []
    for i, (title, src, cat, project, app, obj, iso, lut) in enumerate(data):
        docs.append({
            "_id": str(uuid.uuid4()),
            "title": title, "src": src, "category": cat,
            "project": project, "appareil": app, "objectif": obj,
            "iso": iso, "lut": lut, "order": i, "code": f"P{i+1:02d}",
            "createdAt": datetime.utcnow(),
        })
    await db.photographs.insert_many(docs)


async def seed_videos(db) -> None:
    if await db.videos.count_documents({}) > 0:
        return
    import uuid
    data = [
        ("Nocturne — Short Film", "YOUTUBE", "https://www.youtube.com/embed/5qap5aO4i9A", "03:42", "2025", "Personnel"),
        ("Ambre — Campagne", "YOUTUBE", "https://www.youtube.com/embed/DWcJFNfaw9c", "00:58", "2025", "Maison Ambre"),
        ("Backlight Study", "YOUTUBE", "https://www.youtube.com/embed/jfKfPfyJRdk", "02:10", "2024", "Personnel"),
        ("Reel — Studio Session", "INSTAGRAM", "https://www.instagram.com/reel/C8nF5uJoK-G/embed", "00:30", "2024", "Studio SKYE"),
        ("Reel — Street Walk", "INSTAGRAM", "https://www.instagram.com/reel/C7mQK3voY8P/embed", "00:22", "2024", "Studio SKYE"),
        ("Portrait en Lumière", "YOUTUBE", "https://www.youtube.com/embed/lTRiuFIWV54", "01:45", "2024", "Magazine Noir"),
    ]
    docs = []
    for i, (title, plat, embed, dur, year, client) in enumerate(data):
        docs.append({
            "_id": str(uuid.uuid4()),
            "title": title, "platform": plat, "embed": embed,
            "duration": dur, "year": year, "client": client,
            "order": i, "code": f"V{i+1:02d}",
            "createdAt": datetime.utcnow(),
        })
    await db.videos.insert_many(docs)


async def seed_graphics(db) -> None:
    if await db.graphics.count_documents({}) > 0:
        return
    import uuid
    data = [
        ("Cinémas d'Auteur", "https://images.pexels.com/photos/12838778/pexels-photo-12838778.jpeg", "Affiches", "2025", "Festival Noir", "2025.03", "Adobe Illustrator · Photoshop", "Rétrospective cinéma d'auteur", "Série d'affiches pour un festival rétrospectif. Recherche typographique inspirée des affiches polonaises des années 70, travail sur la hiérarchie et la superposition."),
        ("Mur Urbain", "https://images.pexels.com/photos/10409887/pexels-photo-10409887.jpeg", "Campagne", "2025", "Constituante 2022", "2025.01", "Adobe InDesign · Photoshop", "Campagne d'affichage urbain", "Déploiement d'une campagne d'affichage sauvage. Contraintes : visibilité à distance, lecture rapide, identité forte."),
        ("Brand Personality", "https://images.pexels.com/photos/7661492/pexels-photo-7661492.jpeg", "Identité", "2024", "Studio Atelier", "2024.11", "Figma · Illustrator", "Identité visuelle complète", "Système d'identité basé sur une palette réduite et une grille typographique stricte. Charte de 40 pages."),
        ("Brand Strategy", "https://images.pexels.com/photos/7661590/pexels-photo-7661590.jpeg", "Identité", "2024", "Marque confidentielle", "2024.09", "Figma · After Effects", "Repositionnement de marque", "Accompagnement stratégique : plateforme de marque, territoire visuel, animations de logo, recommandations éditoriales."),
        ("Editorial Study", "https://images.unsplash.com/photo-1583406405106-12a7e3236494", "Édition", "2024", "Revue Obscura", "2024.06", "InDesign · Photoshop", "Maquette éditoriale", "Recherche éditoriale pour une revue photo indépendante. Grilles modulaires, jeux d'échelle, respiration typographique."),
        ("Livre Minimal", "https://images.pexels.com/photos/8824026/pexels-photo-8824026.jpeg", "Édition", "2023", "Auto-édition", "2023.12", "InDesign", "Livre d'artiste", "Ouvrage minimal de 128 pages. Reliure japonaise, papier offset 120g, impression offset deux tons."),
        ("Cover — Abstract", "https://images.unsplash.com/photo-1651443040361-40c9b4c440f8", "Pochette", "2023", "Label Indie", "2023.09", "Photoshop · Illustrator", "Pochette d'album", "Pochette pour un projet musical expérimental. Travail photographique custom puis traitement graphique analogique."),
        ("Dark Product", "https://images.unsplash.com/photo-1609004159066-9932829085ec", "Identité", "2023", "Marque produit", "2023.06", "Figma · Photoshop", "Direction artistique produit", "Direction artistique pour le lancement d'un produit premium. Shooting, mise en page et déclinaisons digitales."),
    ]
    docs = []
    for i, (title, src, typ, year, client, date, soft, theme, desc) in enumerate(data):
        docs.append({
            "_id": str(uuid.uuid4()),
            "title": title, "src": src, "type": typ, "year": year,
            "client": client, "date": date, "software": soft,
            "theme": theme, "description": desc,
            "order": i, "code": f"G{i+1:02d}",
            "createdAt": datetime.utcnow(),
        })
    await db.graphics.insert_many(docs)


async def seed_all(db) -> None:
    await seed_admin(db)
    await seed_studio(db)
    await seed_services(db)
    await seed_categories(db)
    await seed_photographs(db)
    await seed_videos(db)
    await seed_graphics(db)
    logger.info("All seeds applied (idempotent).")
