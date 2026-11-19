"""
SMS Gateway Service for Varsity Chaka
Provides secure multi-provider abstraction for Bangladesh telco SMS dispatch
(Emergency SOS notifications, OTP delivery fallbacks).
Supports SSL Wireless, Greenweb, BulkSMSBD, and generic HTTP webhooks
with safe dry-run logging mode for local testing and CI/CD pipelines.
"""
import logging
import re
from typing import Optional, Dict, Any, List
import httpx
from pydantic import BaseModel
from app.core.config import settings

logger = logging.getLogger("varsity_chaka.sms_gateway")

# In-memory test outbox for test verification without firing external telco requests
TEST_SMS_OUTBOX: List[Dict[str, Any]] = []


class SMSDeliveryResult(BaseModel):
    success: bool
    provider: str
    recipient: str
    message_id: Optional[str] = None
    error: Optional[str] = None
    is_dry_run: bool = False


class SMSGatewayService:
    @staticmethod
    def normalize_bangladeshi_number(phone: str, with_plus: bool = True) -> str:
        """Normalizes local or international format to standard MSISDN."""
        cleaned = re.sub(r"[^\d+]", "", phone.strip())
        if cleaned.startswith("+880"):
            return cleaned if with_plus else cleaned[1:]
        elif cleaned.startswith("880"):
            return f"+{cleaned}" if with_plus else cleaned
        elif cleaned.startswith("01"):
            return f"+88{cleaned}" if with_plus else f"88{cleaned}"
        return cleaned

    @classmethod
    def send_sms(cls, recipient: str, message: str) -> SMSDeliveryResult:
        """
        Dispatches SMS using configured provider credentials.
        Never claims real delivery unless the external provider returns an HTTP 2xx success.
        In dry-run or testing mode, records to TEST_SMS_OUTBOX and logs securely.
        """
        provider = getattr(settings, "SMS_PROVIDER", "generic").lower()
        api_key = getattr(settings, "SMS_API_KEY", "")
        sender_id = getattr(settings, "SMS_SENDER_ID", "VARSITY")
        dry_run = getattr(settings, "SMS_DRY_RUN", True)

        formatted_phone = cls.normalize_bangladeshi_number(recipient, with_plus=False)

        # Record in test outbox for test assertion
        outbox_entry = {
            "recipient": recipient,
            "normalized_recipient": formatted_phone,
            "message": message,
            "provider": provider,
            "dry_run": dry_run,
        }
        TEST_SMS_OUTBOX.append(outbox_entry)

        # Dry run / Missing credentials check
        if dry_run or not api_key:
            logger.info(
                f"[SMS_GATEWAY_DRY_RUN] Provider: '{provider}' | To: {recipient} ({formatted_phone}) | "
                f"Sender: {sender_id} | Message: '{message[:60]}...' | Status: Queued in dry-run outbox"
            )
            return SMSDeliveryResult(
                success=True,
                provider=provider,
                recipient=recipient,
                message_id=f"dry_run_{len(TEST_SMS_OUTBOX)}",
                is_dry_run=True,
            )

        # Real external provider dispatch
        try:
            if provider == "ssl_wireless":
                # SSL Wireless Bangladesh API
                url = getattr(settings, "SMS_API_URL", "https://smsplus.sslwireless.com/api/v3/send-sms")
                payload = {
                    "api_token": api_key,
                    "sid": sender_id,
                    "msisdn": formatted_phone,
                    "sms": message,
                    "csms_id": f"vc_{int(httpx._types.Time.monotonic() if hasattr(httpx._types, 'Time') else 1)}",
                }
                with httpx.Client(timeout=10.0) as client:
                    resp = client.post(url, json=payload)
                if resp.status_code == 200:
                    data = resp.json() if resp.headers.get("content-type", "").startswith("application/json") else {}
                    return SMSDeliveryResult(
                        success=True,
                        provider="ssl_wireless",
                        recipient=recipient,
                        message_id=str(data.get("smsinfo", [{}])[0].get("smsidentifier", "ssl_ok")),
                        is_dry_run=False,
                    )
                else:
                    return SMSDeliveryResult(
                        success=False,
                        provider="ssl_wireless",
                        recipient=recipient,
                        error=f"HTTP {resp.status_code}: {resp.text[:120]}",
                        is_dry_run=False,
                    )

            elif provider == "greenweb":
                # Greenweb Bangladesh API
                url = getattr(settings, "SMS_API_URL", "https://api.greenweb.com.bd/api.php")
                params = {
                    "token": api_key,
                    "to": formatted_phone,
                    "message": message,
                }
                with httpx.Client(timeout=10.0) as client:
                    resp = client.get(url, params=params)
                if resp.status_code == 200 and "Ok" in resp.text:
                    return SMSDeliveryResult(
                        success=True,
                        provider="greenweb",
                        recipient=recipient,
                        message_id="greenweb_ok",
                        is_dry_run=False,
                    )
                else:
                    return SMSDeliveryResult(
                        success=False,
                        provider="greenweb",
                        recipient=recipient,
                        error=f"Greenweb rejected: {resp.text[:120]}",
                        is_dry_run=False,
                    )

            else:
                # Generic HTTP POST Webhook
                url = getattr(settings, "SMS_API_URL", "")
                if not url:
                    return SMSDeliveryResult(
                        success=False,
                        provider="generic",
                        recipient=recipient,
                        error="SMS_API_URL not configured for generic provider",
                        is_dry_run=False,
                    )
                with httpx.Client(timeout=10.0) as client:
                    resp = client.post(
                        url,
                        headers={"Authorization": f"Bearer {api_key}"},
                        json={"recipient": formatted_phone, "message": message, "sender_id": sender_id},
                    )
                success = (200 <= resp.status_code < 300)
                return SMSDeliveryResult(
                    success=success,
                    provider="generic",
                    recipient=recipient,
                    message_id="generic_ok" if success else None,
                    error=None if success else f"HTTP {resp.status_code}",
                    is_dry_run=False,
                )

        except Exception as exc:
            logger.error(f"[SMS_GATEWAY_ERROR] Failed to dispatch SMS to {recipient}: {exc}")
            return SMSDeliveryResult(
                success=False,
                provider=provider,
                recipient=recipient,
                error=str(exc),
                is_dry_run=False,
            )

    @classmethod
    def send_emergency_sos_alert(
        cls,
        contact_name: str,
        contact_phone: str,
        student_name: str,
        corridor: str,
        gps_lat: Optional[float] = None,
        gps_lng: Optional[float] = None,
    ) -> SMSDeliveryResult:
        """Dispatches standardized campus emergency SOS text alert to registered guardian."""
        gps_info = f" Location GPS: {gps_lat:.5f}, {gps_lng:.5f}" if gps_lat and gps_lng else ""
        msg = (
            f"VARSITY CHAKA EMERGENCY ALERT: {student_name} pressed SOS during campus trip on corridor "
            f"'{corridor}'.{gps_info} Please check immediately."
        )
        return cls.send_sms(recipient=contact_phone, message=msg)
