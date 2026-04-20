# Studio SKYE — API Contracts

## Scope
Backend minimal : UNE seule fonctionnalité à implémenter = envoi d'email via Brevo depuis le formulaire de contact. Le reste du site (mock.js) reste frontend-only pour l'instant.

## Environment variables (backend/.env)
- `BREVO_API_KEY` — clé API Brevo (à ajouter par l'utilisateur plus tard)
- `BREVO_FROM_EMAIL` — lestudioskye@gmail.com (doit être vérifié dans Brevo)
- `BREVO_FROM_NAME` — "Studio SKYE"
- `BREVO_TO_EMAIL` — lestudioskye@gmail.com

## Endpoint: POST /api/contact

### Request Body
```json
{
  "name": "string (required, 1-100)",
  "email": "string (required, valid email)",
  "subject": "string (optional, max 200)",
  "projectType": "string (optional, max 100)",
  "message": "string (required, 10-5000)"
}
```

### Success Response (200)
```json
{
  "success": true,
  "message": "Votre message a bien été envoyé. Nous revenons vers vous sous 48h."
}
```

### Error Responses
- `422` — Validation error (Pydantic auto)
- `503` — Service unavailable (clé API manquante)
- `429` — Rate limited by Brevo
- `500` — Erreur serveur / Brevo API failure

### Side effects
1. Envoi d'un email HTML vers `BREVO_TO_EMAIL` (notification admin) avec les données du formulaire formatées, `replyTo` = email du visiteur
2. Envoi d'un email HTML de confirmation vers l'email du visiteur (template sobre reprenant l'identité Studio SKYE)
3. Aucun stockage MongoDB (par choix utilisateur)

## Frontend integration

### File: `/app/frontend/src/pages/Contact.jsx`
- Remplacer `saveContactMessage(form)` par un appel `axios.post(${API}/contact, form)`
- Sur succès : toast success + reset form + état `sent`
- Sur erreur : toast error avec message backend
- Afficher état `loading` pendant l'envoi

### File: `/app/frontend/src/mock.js`
- Retirer `saveContactMessage` (plus utilisé)
- Garder tout le reste (données studio, photos, vidéos, graphics) — utilisé par les pages

## Graceful degradation
- Si `BREVO_API_KEY` absente/vide au runtime, `/api/contact` renvoie `503` avec message utilisateur clair : "Le service d'envoi d'email n'est pas encore configuré. Veuillez réessayer plus tard ou contacter lestudioskye@gmail.com."
- Le serveur démarre quand même (pas de crash startup)
