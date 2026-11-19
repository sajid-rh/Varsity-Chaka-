import os
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings
from app.core.mail import MailerService, TEST_OUTBOX
from app.core.sms import SMSGatewayService, TEST_SMS_OUTBOX, SMSDeliveryResult

client = TestClient(app)


def test_password_reset_email_uses_configurable_frontend_base_url():
    TEST_OUTBOX.clear()
    original_url = settings.FRONTEND_BASE_URL
    try:
        settings.FRONTEND_BASE_URL = "https://app.varsitychaka.com"
        success = MailerService.send_password_reset_email(
            recipient_email="student.reset@diu.edu.bd",
            reset_token="test_token_xyz_123",
            name="John Doe",
        )
        assert success is True
        assert len(TEST_OUTBOX) > 0
        last_email = TEST_OUTBOX[-1]
        assert last_email["to"] == "student.reset@diu.edu.bd"
        assert "https://app.varsitychaka.com/#/reset-password?token=test_token_xyz_123" in last_email["body"]
        assert "http://localhost:5173" not in last_email["body"]
    finally:
        settings.FRONTEND_BASE_URL = original_url


def test_sms_gateway_phone_normalization_and_dry_run():
    TEST_SMS_OUTBOX.clear()
    # 1. Normalization checks
    num1 = SMSGatewayService.normalize_bangladeshi_number("01712345678", with_plus=False)
    assert num1 == "8801712345678"
    num2 = SMSGatewayService.normalize_bangladeshi_number("+8801812345678", with_plus=True)
    assert num2 == "+8801812345678"
    num3 = SMSGatewayService.normalize_bangladeshi_number("019 1234-5678", with_plus=False)
    assert num3 == "8801912345678"

    # 2. Dry-run dispatch check
    result = SMSGatewayService.send_emergency_sos_alert(
        contact_name="Father",
        contact_phone="01711223344",
        student_name="Tarek Rahman",
        corridor="Mirpur 10 - Ashulia",
        gps_lat=23.8071,
        gps_lng=90.3686,
    )
    assert isinstance(result, SMSDeliveryResult)
    assert result.success is True
    assert result.is_dry_run is True
    assert len(TEST_SMS_OUTBOX) > 0
    last_sms = TEST_SMS_OUTBOX[-1]
    assert "Tarek Rahman pressed SOS" in last_sms["message"]
    assert "23.80710, 90.36860" in last_sms["message"]


def test_sms_gateway_error_handling_when_misconfigured():
    original_dry_run = settings.SMS_DRY_RUN
    original_api_key = settings.SMS_API_KEY
    original_provider = settings.SMS_PROVIDER
    try:
        settings.SMS_DRY_RUN = False
        settings.SMS_API_KEY = "live_fake_key_123"
        settings.SMS_PROVIDER = "generic"
        settings.SMS_API_URL = ""  # Intentionally missing URL

        result = SMSGatewayService.send_sms(
            recipient="01711223344",
            message="Test unconfigured",
        )
        assert result.success is False
        assert "not configured" in result.error
    finally:
        settings.SMS_DRY_RUN = original_dry_run
        settings.SMS_API_KEY = original_api_key
        settings.SMS_PROVIDER = original_provider
