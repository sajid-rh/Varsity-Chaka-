import os
import asyncio
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI, Request, status
from fastapi.encoders import jsonable_encoder
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import settings
from app.core.storage import ensure_storage_directories
from app.api.v1.api import api_router
from app.db.init_db import init_db
from app.db.session import engine, SessionLocal
from app.services.trip_lifecycle_service import TripLifecycleService
from sqlalchemy import text

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("varsity_chaka")


async def stale_trip_cleanup_worker(interval_seconds: int = 1800):
    """
    Background worker that periodically sweeps in-progress trips exceeding
    their departure schedule plus grace period, auto-completing them safely.
    Runs every 30 minutes in production; gracefully handles cancellation on server shutdown.
    """
    logger.info("Starting automatic stale-trip lifecycle background worker (interval: %ds).", interval_seconds)
    while True:
        try:
            await asyncio.sleep(interval_seconds)
            with SessionLocal() as db:
                result = TripLifecycleService.auto_complete_stale_trips(db=db, grace_hours=2.0)
                if result.completed_rides_count > 0:
                    logger.info("Lifecycle background sweeper auto-completed %d stale ride(s).", result.completed_rides_count)
        except asyncio.CancelledError:
            logger.info("Stale-trip lifecycle worker received cancel signal, shutting down safely.")
            break
        except Exception as err:
            logger.error("Error during automatic stale-trip lifecycle sweep: %s", err)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan context manager for startup and shutdown events."""
    logger.info("Initializing %s backend (Phase 1)...", settings.PROJECT_NAME)
    cleanup_task = None
    try:
        # Initialize private document storage directories (Phase 4)
        ensure_storage_directories()
        # Initialize database tables and seed default university tenant (DIU)
        init_db()
        logger.info("Database initialized and verified successfully.")

        # Spawn background stale-trip lifecycle sweeper (Phase 7)
        if settings.ENVIRONMENT != "test" and not os.environ.get("PYTEST_CURRENT_TEST"):
            cleanup_task = asyncio.create_task(stale_trip_cleanup_worker(interval_seconds=1800))
    except Exception as exc:
        logger.critical("Backend startup/database initialization failed: %s", exc, exc_info=True)
        raise exc
    yield
    if cleanup_task:
        cleanup_task.cancel()
        try:
            await cleanup_task
        except asyncio.CancelledError:
            pass
    logger.info("Shutting down %s backend.", settings.PROJECT_NAME)


app = FastAPI(
    title=settings.PROJECT_NAME,
    description=(
        "Varsity Chaka is a multi-university motorcycle ride-sharing platform "
        "exclusively for verified university students. Phase 1 provides the core API "
        "and multi-tenant university foundation."
    ),
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json" if (settings.DEBUG or settings.ENVIRONMENT != "production") else None,
    docs_url="/docs" if (settings.DEBUG or settings.ENVIRONMENT != "production") else None,
    redoc_url="/redoc" if (settings.DEBUG or settings.ENVIRONMENT != "production") else None,
    lifespan=lifespan,
)

# CORS Configuration: allow configured origins + any local development port regex
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS or ["*"],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


# Standard Exception Handlers for clean API responses
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        headers=getattr(exc, "headers", None),
        content={
            "success": False,
            "detail": exc.detail,
            "error": {
                "status_code": exc.status_code,
                "message": exc.detail,
                "path": request.url.path,
            }
        },
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "error": {
                "status_code": status.HTTP_422_UNPROCESSABLE_ENTITY,
                "message": "Validation error in request parameters",
                "details": jsonable_encoder(exc.errors()),
                "path": request.url.path,
            }
        },
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled server exception at %s: %s", request.url.path, exc, exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "error": {
                "status_code": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "message": "An internal server error occurred",
                "path": request.url.path,
            }
        },
    )


# Root route
@app.get(
    "/",
    summary="Root Endpoint",
    description="Varsity Chaka API root entrypoint with status and documentation pointers.",
    tags=["Root"],
)
def root_endpoint():
    return {
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "status": "online",
        "documentation": "/docs",
        "api_v1": settings.API_V1_STR,
    }


# Required Phase 1 Health Check Endpoint: GET /api/health
@app.get(
    "/api/health",
    summary="Direct API Health Check",
    description="Health check endpoint verifying the backend is running and database is reachable.",
    tags=["Health"],
)
def api_health():
    db_status = "connected"
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return {
        "status": "healthy" if db_status == "connected" else "degraded",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "phase": "Phase 1 - Project Foundation",
        "database": db_status,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


# Mount API V1 Router
app.include_router(api_router, prefix=settings.API_V1_STR)

