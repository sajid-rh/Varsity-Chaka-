"""
Enterprise Mailer Service for Varsity Chaka
Integrates Resend REST API (https://api.resend.com/emails) with HTTPS Bearer authentication.
Includes failsafe logging fallback for local development and automated test suites.
Never leaks credentials, tokens, or private secrets in application logs.
"""
import logging
from typing import Optional, List, Dict, Any, Tuple
import httpx
from app.core.config import settings

logger = logging.getLogger("varsity_chaka.mailer")

# In-memory test mailbox for automated testing and verification
TEST_OUTBOX: List[Dict[str, Any]] = []

RESEND_API_URL = "https://api.resend.com/emails"


class MailerService:
    @staticmethod
    def get_resend_config() -> Tuple[str, str, str]:
        """
        Resolves effective Resend API configuration.
        Returns: (api_key, sender_email, sender_name)
        """
        api_key = (
            getattr(settings, "RESEND_API_KEY", "").strip()
            or getattr(settings, "SMTP_PASSWORD", "").strip()
        )
        sender_email = (
            getattr(settings, "RESEND_FROM_EMAIL", "").strip()
            or getattr(settings, "EMAILS_FROM_EMAIL", "").strip()
            or "noreply@n4server.bid"
        )
        sender_name = (
            getattr(settings, "RESEND_FROM_NAME", "").strip()
            or getattr(settings, "EMAILS_FROM_NAME", "").strip()
            or "Varsity Chaka"
        )
        return api_key, sender_email, sender_name

    @staticmethod
    def is_configured() -> bool:
        """
        Checks whether a valid Resend API key is configured.
        Rejects empty values and standard placeholder 're_key'.
        """
        api_key, _, _ = MailerService.get_resend_config()
        return bool(api_key and api_key != "re_key" and api_key.startswith("re_"))

    @staticmethod
    def test_resend_connection() -> Dict[str, Any]:
        """
        Validates Resend API configuration status without sending an email.
        Safe for diagnostics; masks API keys in output.
        """
        api_key, sender_email, sender_name = MailerService.get_resend_config()

        if not MailerService.is_configured():
            return {
                "success": False,
                "configured": False,
                "provider": "Resend REST API",
                "sender_email": sender_email,
                "sender_name": sender_name,
                "message": "Resend API key not set or contains placeholder (RESEND_API_KEY). Mock mailer is active."
            }

        masked_key = f"{api_key[:6]}...{api_key[-4:]}" if len(api_key) > 10 else "***"
        return {
            "success": True,
            "configured": True,
            "provider": "Resend REST API",
            "sender_email": sender_email,
            "sender_name": sender_name,
            "key_masked": masked_key,
            "message": f"Resend API key configured with sender {sender_name} <{sender_email}>."
        }

    # Backward compatibility alias
    test_smtp_connection = test_resend_connection

    @staticmethod
    def send_email(
        recipient_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None
    ) -> bool:
        """
        Dispatches email via Resend REST API (https://api.resend.com/emails).
        Falls back to local logger and TEST_OUTBOX if RESEND_API_KEY is not configured.
        """
        api_key, sender_email, sender_name = MailerService.get_resend_config()

        # Always record in test outbox for test suites and development inspectability
        TEST_OUTBOX.append({
            "to": recipient_email,
            "subject": subject,
            "html": html_content,
            "body": text_content or html_content,
        })

        if not MailerService.is_configured():
            logger.info(
                "[MOCK_MAILER] Sent email to %s | Subject: '%s' | (Resend API key not configured; stored in TEST_OUTBOX)",
                recipient_email, subject
            )
            return True

        from_header = f"{sender_name} <{sender_email}>"
        payload: Dict[str, Any] = {
            "from": from_header,
            "to": [recipient_email],
            "subject": subject,
            "html": html_content,
        }
        if text_content:
            payload["text"] = text_content

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }

        try:
            with httpx.Client(timeout=12.0) as client:
                response = client.post(RESEND_API_URL, headers=headers, json=payload)

            if response.status_code in (200, 201):
                res_data = response.json()
                logger.info(
                    "[RESEND_EMAIL] Delivered email to %s | Resend ID: %s | Subject: '%s'",
                    recipient_email, res_data.get("id"), subject
                )
                return True
            else:
                logger.error(
                    "[RESEND_EMAIL_ERROR] Failed to send email to %s: HTTP %s - %s",
                    recipient_email, response.status_code, response.text
                )
                return False
        except Exception as e:
            logger.error(
                "[RESEND_EMAIL_EXCEPTION] Exception sending email to %s via Resend: %s",
                recipient_email, str(e)
            )
            return False

    @staticmethod
    def send_verification_email(
        recipient_email: str,
        name: str,
        verification_link: str,
        code: Optional[str] = None,
        expire_minutes: int = 30
    ) -> bool:
        """
        Constructs and dispatches the official branded Varsity Chaka email verification message.
        Supports both single-click URL token verification and numeric code fallback.
        """
        # Backward compatibility if positional args were (email, code, name)
        if verification_link and not verification_link.startswith("http") and not code:
            code = verification_link
            base_url = getattr(settings, "FRONTEND_BASE_URL", "http://localhost:5173").rstrip("/")
            verification_link = f"{base_url}/#/verify-email?email={recipient_email}"

        subject = "Verify Your Varsity Chaka Email Address"

        code_snippet_html = ""
        code_snippet_text = ""
        if code:
            code_snippet_html = f"""
            <div style="margin: 24px 0 16px 0; text-align: center;">
                <p style="margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: 600;">Or enter this verification code:</p>
                <div style="display: inline-block; background-color: #f1f5f9; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 10px 24px; font-size: 26px; font-weight: 800; letter-spacing: 6px; color: #0f172a; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;">
                    {code}
                </div>
            </div>
            """
            code_snippet_text = f"\nVerification Code: {code}\n"

        text_content = f"""Hello {name},

Thank you for registering with Varsity Chaka — Bangladesh's trusted university ride-sharing community.

To complete your registration and activate your university account, please verify your email address by clicking the link below:

{verification_link}
{code_snippet_text}
This verification link expires in {expire_minutes} minutes and can only be used once.

If you did not create a Varsity Chaka account, no action is required. You can safely ignore this email.

—
The Varsity Chaka Campus Team
Safe • Affordable • Campus Connected
"""

        html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Varsity Chaka Email Address</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f8fafc; padding: 40px 16px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; background-color: #ffffff; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 18px rgba(15, 23, 42, 0.06); border: 1px solid #e2e8f0;">
          
          <!-- Brand Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 32px 32px; text-align: center; border-bottom: 3px solid #55B4F0;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center">
                    <div style="display: inline-block; width: 44px; height: 44px; line-height: 44px; background: rgba(85, 180, 240, 0.15); border: 1.5px solid #55B4F0; border-radius: 12px; font-size: 24px; margin-bottom: 8px;">
                      🚲
                    </div>
                    <h1 style="margin: 6px 0 0 0; font-size: 22px; font-weight: 800; letter-spacing: -0.3px; color: #ffffff;">
                      Varsity <span style="color: #55B4F0;">Chaka</span>
                    </h1>
                    <p style="margin: 4px 0 0 0; font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600;">
                      Campus Ride-Sharing Network
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 36px 32px 28px 32px;">
              <h2 style="margin: 0 0 16px 0; font-size: 20px; font-weight: 700; color: #0f172a;">
                Verify Your University Email
              </h2>
              
              <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #334155;">
                Hello <strong>{name}</strong>,
              </p>

              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #334155;">
                Thank you for joining <strong>Varsity Chaka</strong> — Bangladesh's dedicated university ride-sharing community.
                To activate your account and start requesting or offering campus rides, please confirm your university email address.
              </p>

              <!-- CTA Button -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 28px 0;">
                <tr>
                  <td align="center">
                    <a href="{verification_link}" target="_blank" style="display: inline-block; background-color: #55B4F0; color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 34px; border-radius: 8px; box-shadow: 0 4px 12px rgba(85, 180, 240, 0.35); text-align: center; letter-spacing: 0.2px;">
                      Verify My Email
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Alternative Code fallback if provided -->
              {code_snippet_html}

              <!-- Expiry Alert Callout -->
              <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; border-radius: 6px; padding: 12px 16px; margin: 24px 0;">
                <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #1e40af;">
                  ⏳ <strong>Security Notice:</strong> This verification link expires in <strong>{expire_minutes} minutes</strong> and can only be used once.
                </p>
              </div>

              <!-- Fallback Direct URL -->
              <p style="margin: 24px 0 8px 0; font-size: 12px; color: #64748b; line-height: 1.5;">
                If the button above does not work, copy and paste this link into your web browser:
              </p>
              <p style="margin: 0 0 24px 0; font-size: 12px; word-break: break-all; color: #0284c7; background: #f8fafc; padding: 10px 12px; border-radius: 6px; border: 1px solid #e2e8f0; font-family: monospace;">
                <a href="{verification_link}" style="color: #0284c7; text-decoration: underline;">{verification_link}</a>
              </p>

              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 28px 0;" />

              <!-- Security Advice -->
              <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #94a3b8;">
                If you did not register for a Varsity Chaka account, you can safely ignore this email. No changes will be made to your account.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0 0 4px 0; font-size: 12px; color: #64748b; font-weight: 600;">
                Varsity Chaka &bull; Safe, Affordable, Campus-Connected
              </p>
              <p style="margin: 0; font-size: 11px; color: #94a3b8;">
                Dhaka, Bangladesh &bull; Official Inter-Campus Ride-Sharing Network
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""
        return MailerService.send_email(recipient_email, subject, html_content, text_content)

    @staticmethod
    def send_password_reset_email(recipient_email: str, reset_token: str, name: str) -> bool:
        """
        Sends password reset link to user.
        """
        subject = "Varsity Chaka — Password Reset Request"
        base_url = getattr(settings, "FRONTEND_BASE_URL", "http://localhost:5173").rstrip("/")
        reset_link = f"{base_url}/#/reset-password?token={reset_token}"
        text = f"Hello {name},\n\nYou requested a password reset for your Varsity Chaka account.\nClick the link below or enter token: {reset_token}\n{reset_link}\nThis token expires in 15 minutes."
        html = f"""
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b;">
            <h2 style="color: #2563eb;">Varsity Chaka Password Reset</h2>
            <p>Hello <strong>{name}</strong>,</p>
            <p>We received a request to reset the password for your account.</p>
            <p>Click the link below or copy your reset token into the reset form:</p>
            <div style="padding: 12px 0;">
                <a href="{reset_link}" style="background-color: #2563eb; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: bold;">Reset My Password</a>
            </div>
            <p style="background: #f1f5f9; padding: 8px 12px; font-family: monospace; font-size: 14px; border-radius: 4px;">Token: {reset_token}</p>
            <p style="color: #64748b; font-size: 13px;">This reset token expires in 15 minutes and can only be used once. If you did not request this, please contact campus security.</p>
        </div>
        """
        return MailerService.send_email(recipient_email, subject, html, text)
