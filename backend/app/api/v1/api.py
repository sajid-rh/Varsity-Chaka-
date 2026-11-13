from fastapi import APIRouter
from app.api.v1.endpoints import health, universities, auth, admin

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health"])
api_router.include_router(universities.router, prefix="/universities", tags=["Universities"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin Portal"])



