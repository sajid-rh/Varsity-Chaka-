"""
Enterprise Mailer Service for Varsity Chaka
Supports real SMTP delivery (TLS/SSL) with fail-safe logging fallback
for local development and integration test suites.
"""
import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional, List, Dict
from app.core.config import settings

logger = logging.getLogger("varsity_chaka.mailer")

# In-memory test mailbox for automated testing verification
TEST_OUTBOX: List[Dict[str, str]] = []


class MailerService:
    @staticmethod
    def send_email(
        recipient_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None
    ) -> bool:
        """
        Sends an email using configured SMTP parameters.
        Falls back to local logger and test outbox if SMTP credentials are omitted.
        """
        sender_email = getattr(settings, "EMAILS_FROM_EMAIL", "noreply@varsitychaka.com")
        smtp_host = getattr(settings, "SMTP_HOST", "")
        smtp_port = getattr(settings, "SMTP_PORT", 587)
        smtp_user = getattr(settings, "SMTP_USER", "")
        smtp_password = getattr(settings, "SMTP_PASSWORD", "")

        # Always store in test outbox for verification in test environments
        TEST_OUTBOX.append({
            "to": recipient_email,
            "subject": subject,
            "body": text_content or html_content
        })

        if not smtp_host or not smtp_user:
            logger.info(
                f"[MOCK_SMTP] Sent email to {recipient_email} | Subject: '{subject}' | (SMTP credentials not set; email captured in test outbox)"
            )
            return True

        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = sender_email
            msg["To"] = recipient_email

            if text_content:
                msg.attach(MIMEText(text_content, "plain"))
            msg.attach(MIMEText(html_content, "html"))

            with smtplib.SMTP(smtp_host, int(smtp_port), timeout=10) as server:
                server.starttls()
                server.login(smtp_user, smtp_password)
                server.sendmail(sender_email, recipient_email, msg.as_string())

            logger.info(f"[REAL_SMTP] Successfully delivered email to {recipient_email} via {smtp_host}:{smtp_port}")
            return True
        except Exception as e:
            logger.error(f"[SMTP_ERROR] Failed to send email to {recipient_email}: {e}")
            return False

    @staticmethod
    def send_verification_email(recipient_email: str, code: str, name: str) -> bool:
        subject = "Varsity Chaka — Your Email Verification Code"
        text = f"Hello {name},\n\nYour Varsity Chaka email verification code is: {code}\nThis code is valid for 15 minutes."
        html = f"""
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b;">
            <h2 style="color: #059669;">Welcome to Varsity Chaka</h2>
            <p>Hello <strong>{name}</strong>,</p>
            <p>Thank you for joining Bangladesh's trusted university ride-sharing community.</p>
            <p>Your 6-digit email verification code is:</p>
            <div style="font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #0f172a; padding: 12px 0;">{code}</div>
            <p style="color: #64748b; font-size: 13px;">This code expires in 15 minutes. If you did not register for Varsity Chaka, please ignore this email.</p>
        </div>
        """
        return MailerService.send_email(recipient_email, subject, html, text)

    @staticmethod
    def send_password_reset_email(recipient_email: str, reset_token: str, name: str) -> bool:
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
