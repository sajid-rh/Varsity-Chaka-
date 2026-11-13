from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db.session import get_db
from app.schemas.common import HealthResponse

router = APIRouter()


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="System Health Check",
    description="Returns the health status of the Varsity Chaka API and verifies database connectivity.",
)
def get_health(db: Session = Depends(get_db)):
    """Health check endpoint confirming that backend and database are healthy."""
    db_status = "connected"
    try:
        # Portable ping check
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return HealthResponse(
        status="healthy" if db_status == "connected" else "degraded",
        app="Varsity Chaka API",
        version="1.0.0",
        database=db_status,
        timestamp=datetime.now(timezone.utc),
    )

