"""Brevo transactional email service for Studio SKYE contact form."""

import os
import logging
import httpx
from typing import Tuple, Optional
from datetime import datetime

logger = logging.getLogger(__name__)

BREVO_API_URL = "https://api.brevo.com/v3/smtp/email"
REQUEST_TIMEOUT = 15.0


class BrevoService:
    """Service wrapping Brevo transactional email API."""

    def __init__(self) -> None:
        self.api_key = os.environ.get("BREVO_API_KEY", "").strip()
        self.from_email = os.environ.get("BREVO_FROM_EMAIL", "").strip()
        self.from_name = os.environ.get("BREVO_FROM_NAME", "Studio SKYE").strip()
        self.to_email = os.environ.get("BREVO_TO_EMAIL", "").strip()

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key and self.from_email and self.to_email)

    # ---------- TEMPLATES ---------- #

    def _notification_html(
        self,
        name: str,
        email: str,
        subject: str,
        project_type: str,
        message: str,
    ) -> str:
        """Email received by the studio admin."""
        now = datetime.utcnow().strftime("%d.%m.%Y · %H:%M UTC")
        safe_msg = (message or "").replace("\n", "<br/>")
        return f"""
<!DOCTYPE html>
<html>
  <head><meta charset="utf-8"/></head>
  <body style="margin:0;padding:0;background:#0a0a0a;color:#e8e8e8;font-family:Arial,Helvetica,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#111;border:1px solid #1f1f1f;">
            <tr>
              <td style="padding:28px 32px;border-bottom:1px solid #1f1f1f;">
                <div style="color:#FF680A;font-family:'Courier New',monospace;font-size:11px;letter-spacing:3px;text-transform:uppercase;">— Studio Skye · Nouveau message</div>
                <div style="color:#9a9a9a;font-family:'Courier New',monospace;font-size:11px;margin-top:6px;">{now}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <table width="100%" cellpadding="0" cellspacing="0" style="font-family:'Courier New',monospace;font-size:12px;color:#e8e8e8;">
                  <tr><td style="color:#6a6a6a;padding:6px 0;width:120px;">NOM</td><td style="padding:6px 0;">{name}</td></tr>
                  <tr><td style="color:#6a6a6a;padding:6px 0;">EMAIL</td><td style="padding:6px 0;"><a href="mailto:{email}" style="color:#FF680A;text-decoration:none;">{email}</a></td></tr>
                  <tr><td style="color:#6a6a6a;padding:6px 0;">PROJET</td><td style="padding:6px 0;">{project_type or "—"}</td></tr>
                  <tr><td style="color:#6a6a6a;padding:6px 0;">SUJET</td><td style="padding:6px 0;">{subject or "—"}</td></tr>
                </table>
                <div style="margin-top:28px;padding:20px;border:1px solid #1f1f1f;background:#0d0d0d;">
                  <div style="color:#6a6a6a;font-family:'Courier New',monospace;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:12px;">Message</div>
                  <div style="color:#e8e8e8;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;">{safe_msg}</div>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;border-top:1px solid #1f1f1f;color:#6a6a6a;font-family:'Courier New',monospace;font-size:10px;letter-spacing:2px;text-transform:uppercase;">
                Répondez directement à cet email pour contacter l'expéditeur.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
""".strip()

    def _confirmation_html(self, name: str) -> str:
        """Auto-confirmation email sent back to the visitor."""
        first_name = (name or "").split(" ")[0] if name else ""
        return f"""
<!DOCTYPE html>
<html>
  <head><meta charset="utf-8"/></head>
  <body style="margin:0;padding:0;background:#0a0a0a;color:#e8e8e8;font-family:Arial,Helvetica,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:48px 20px;">
      <tr>
        <td align="center">
          <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#0d0d0d;border:1px solid #1f1f1f;">
            <tr>
              <td style="padding:36px 36px 12px;">
                <div style="color:#FF680A;font-family:'Courier New',monospace;font-size:11px;letter-spacing:3px;text-transform:uppercase;">Studio Skye · Accusé de réception</div>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 36px 28px;">
                <h1 style="margin:0;color:#ffffff;font-family:Georgia,'Times New Roman',serif;font-weight:300;font-size:32px;line-height:1.2;">
                  Message reçu,<br/>
                  <span style="font-style:italic;color:#FF680A;">merci{(' ' + first_name) if first_name else ''}.</span>
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:0 36px 32px;color:#b5b5b5;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;">
                <p style="margin:0 0 16px;">Votre message nous est bien parvenu. Nous prenons le temps de le lire attentivement et revenons vers vous sous <strong style="color:#ffffff;">48&nbsp;heures</strong>.</p>
                <p style="margin:0 0 16px;">En attendant, n'hésitez pas à explorer nos travaux récents ou à suivre nos dernières créations sur Instagram.</p>
                <p style="margin:24px 0 0;color:#9a9a9a;font-family:'Courier New',monospace;font-size:12px;letter-spacing:1px;">— L'équipe Studio SKYE</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 36px;border-top:1px solid #1f1f1f;color:#6a6a6a;font-family:'Courier New',monospace;font-size:10px;letter-spacing:2px;text-transform:uppercase;">
                Studio Skye · Studio de création visuelle · FR<br/>
                <a href="https://www.instagram.com/le_studio_skye" style="color:#FF680A;text-decoration:none;">Instagram @le_studio_skye</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
""".strip()

    # ---------- SENDER ---------- #

    async def _send(self, payload: dict) -> Tuple[bool, Optional[str], Optional[str]]:
        """Low-level send. Returns (ok, messageId, error_message)."""
        headers = {
            "api-key": self.api_key,
            "content-type": "application/json",
            "accept": "application/json",
        }
        try:
            async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
                resp = await client.post(BREVO_API_URL, json=payload, headers=headers)
        except httpx.TimeoutException:
            logger.error("Brevo request timed out")
            return False, None, "timeout"
        except httpx.HTTPError as e:
            logger.error("Brevo network error: %s", e)
            return False, None, "network"

        if resp.status_code == 201:
            data = resp.json() if resp.content else {}
            return True, data.get("messageId"), None
        if resp.status_code == 401:
            logger.error("Brevo auth failed (401)")
            return False, None, "auth"
        if resp.status_code == 429:
            logger.warning("Brevo rate limited (429)")
            return False, None, "rate_limit"
        if resp.status_code == 400:
            logger.error("Brevo bad request: %s", resp.text)
            return False, None, "bad_request"
        logger.error("Brevo unexpected status %s: %s", resp.status_code, resp.text)
        return False, None, "unexpected"

    async def send_notification(
        self,
        name: str,
        email: str,
        subject: str,
        project_type: str,
        message: str,
    ) -> Tuple[bool, Optional[str]]:
        html = self._notification_html(name, email, subject, project_type, message)
        payload = {
            "sender": {"name": self.from_name, "email": self.from_email},
            "to": [{"email": self.to_email, "name": "Studio SKYE"}],
            "replyTo": {"email": email, "name": name},
            "subject": f"[Studio SKYE] {subject or 'Nouveau message'} — {name}",
            "htmlContent": html,
            "tags": ["contact_form", "notification"],
        }
        ok, _msg_id, err = await self._send(payload)
        return ok, err

    async def send_confirmation(self, name: str, email: str) -> Tuple[bool, Optional[str]]:
        html = self._confirmation_html(name)
        payload = {
            "sender": {"name": self.from_name, "email": self.from_email},
            "to": [{"email": email, "name": name or email}],
            "subject": "Studio SKYE — Nous avons bien reçu votre message",
            "htmlContent": html,
            "tags": ["contact_form", "confirmation"],
        }
        ok, _msg_id, err = await self._send(payload)
        return ok, err


brevo_service = BrevoService()
