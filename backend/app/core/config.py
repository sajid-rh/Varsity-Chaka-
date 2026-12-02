from pathlib import Path
from typing import List, Union
from pydantic import AnyHttpUrl, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Canonical project root and backend directory paths
_BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
_DEFAULT_DB_PATH = (_BACKEND_DIR / "varsity_chaka.db").resolve()
_DEFAULT_UPLOAD_DIR = (_BACKEND_DIR / "uploads" / "documents").resolve()



class Settings(BaseSettings):
    PROJECT_NAME: str = "Varsity Chaka"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    API_V1_STR: str = "/api/v1"

    # Database settings: Uses canonical absolute path to prevent CWD-dependent database drift.
    DATABASE_URL: str = f"sqlite:///{_DEFAULT_DB_PATH.as_posix()}"

    # Security & JWT Configuration
    SECRET_KEY: str = "varsity_chaka_super_secret_jwt_key_2026_phase2_dev_only"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    VERIFICATION_CODE_EXPIRE_HOURS: int = 24
    EMAIL_VERIFICATION_TOKEN_EXPIRE_MINUTES: int = 30

    # Document Storage Configuration (Phase 4)
    UPLOAD_DIR: Path = _DEFAULT_UPLOAD_DIR
    MAX_UPLOAD_SIZE_BYTES: int = 5 * 1024 * 1024  # 5 MB
    ALLOWED_DOCUMENT_EXTENSIONS: List[str] = [".jpg", ".jpeg", ".png", ".pdf"]


    # Default Development Admin Credentials (Part C)
    ADMIN_USERNAME: str = "tarek"
    ADMIN_PASSWORD: str = "tarek12345"
    ADMIN_EMAIL: str = "admin@varsitychaka.com"

    # CORS settings
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://[::1]:5173",
        "http://[::1]:8000",
    ]

    # Frontend Base URL for Web client links (Password Reset, Notifications)
    FRONTEND_BASE_URL: str = "http://localhost:5173"

    # Email Delivery Configuration (Resend REST API)
    RESEND_API_KEY: str = ""
    RESEND_FROM_EMAIL: str = "noreply@n4server.bid"
    RESEND_FROM_NAME: str = "Varsity Chaka"
    EMAILS_FROM_EMAIL: str = "noreply@n4server.bid"
    EMAILS_FROM_NAME: str = "Varsity Chaka"

    # SMS Gateway Configuration (Bangladesh Telco SMS: e.g., SSL Wireless, Greenweb, BulkSMSBD)
    SMS_PROVIDER: str = "generic"  # "ssl_wireless", "greenweb", "bulksmsbd", "generic"
    SMS_API_KEY: str = ""
    SMS_API_URL: str = ""
    SMS_SENDER_ID: str = "VARSITY"
    SMS_DRY_RUN: bool = True  # In dev/testing, dry run logs instead of making paid external calls

    @model_validator(mode="after")
    def validate_production_security(self) -> "Settings":
        env = (self.ENVIRONMENT or "development").strip().lower()
        if env == "production":
            key = self.SECRET_KEY or ""
            # 1. Minimum key length validation (32 characters / 256 bits)
            if len(key) < 32:
                raise ValueError(
                    "CRITICAL SECURITY VIOLATION: Production SECRET_KEY must be at least 32 characters long. "
                    "Generate a cryptographically secure token using `openssl rand -hex 32`."
                )

            # 2. Reject known development defaults and weak keys
            prohibited_substrings = [
                "varsity_chaka_super_secret_jwt_key_2026_phase2_dev_only",
                "changeme",
                "replace_with",
                "default",
                "secret_key",
                "password",
                "admin",
                "12345678901234567890123456789012",
            ]
            key_lower = key.lower()
            for prohibited in prohibited_substrings:
                if prohibited in key_lower:
                    raise ValueError(
                        f"CRITICAL SECURITY VIOLATION: Production SECRET_KEY cannot contain weak or placeholder value '{prohibited}'. "
                        "A cryptographically secure key must be provided via the SECRET_KEY environment variable."
                    )

            # 3. Reject DEBUG mode in production
            if self.DEBUG:
                raise ValueError(
                    "CRITICAL SECURITY VIOLATION: DEBUG mode cannot be enabled in a production environment. "
                    "Set DEBUG=False in environment variables."
                )

            # 4. Reject default development admin password in production
            if self.ADMIN_PASSWORD == "tarek12345":
                raise ValueError(
                    "CRITICAL SECURITY VIOLATION: Default admin password ('tarek12345') is not permitted in production. "
                    "Set ADMIN_PASSWORD via environment variable."
                )

        return self

    def __repr__(self) -> str:
        """Secure representation that prevents secret key or credential exposure in logs."""
        return (
            f"<Settings project='{self.PROJECT_NAME}' env='{self.ENVIRONMENT}' "
            f"version='{self.VERSION}' debug={self.DEBUG}>"
        )

    def get_masked_secret_key(self) -> str:
        """Returns masked secret key for security audit reporting without leaking raw token."""
        if not self.SECRET_KEY:
            return "NOT_SET"
        if len(self.SECRET_KEY) <= 8:
            return "********"
        return f"{self.SECRET_KEY[:3]}...{self.SECRET_KEY[-3:]} ({len(self.SECRET_KEY)} chars)"

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def assemble_db_url(cls, v: str) -> str:
        if v and v.startswith("sqlite:///") and not v.startswith("sqlite:////"):
            rel_path = v[len("sqlite:///"):]
            if rel_path.startswith("./"):
                rel_path = rel_path[2:]
            if not Path(rel_path).is_absolute():
                abs_path = (_BACKEND_DIR / rel_path).resolve().as_posix()
                return f"sqlite:///{abs_path}"
        return v

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, (list, str)):
            return v
        raise ValueError(v)

    model_config = SettingsConfigDict(
        env_file=(str(Path(__file__).resolve().parent.parent.parent / ".env"), ".env"),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings()

