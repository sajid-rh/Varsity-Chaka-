from fastapi import APIRouter
from app.api.v1.endpoints import (
    health,
    universities,
    auth,
    admin,
    users,
    motorcycles,
    rides,
    ride_requests,
    notifications,
    reviews,
    documents,
    locations,
    safety,
    uni_admin,
    contact,
    support,
    platform,
    payments,
    messages,
)

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health"])
api_router.include_router(platform.router, prefix="/platform", tags=["Platform & Branding"])
api_router.include_router(payments.router, prefix="/payments", tags=["Payments & Fuel Gateway"])
api_router.include_router(universities.router, prefix="/universities", tags=["Universities"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin Portal"])
api_router.include_router(uni_admin.router, prefix="/uni-admin", tags=["University Admin Portal"])
api_router.include_router(users.router, prefix="/users", tags=["User Profile"])
api_router.include_router(motorcycles.router, prefix="/motorcycles", tags=["Motorcycles"])
api_router.include_router(rides.router, prefix="/rides", tags=["Rides"])
api_router.include_router(ride_requests.router, tags=["Ride Requests & My Rides"])
api_router.include_router(locations.router, tags=["Live Location & Telemetry"])
api_router.include_router(safety.router, prefix="/safety", tags=["Safety, SOS & Incidents"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
api_router.include_router(reviews.router, prefix="/reviews", tags=["Reviews & Ratings"])
api_router.include_router(documents.router, prefix="/documents", tags=["Documents"])
api_router.include_router(contact.router, prefix="/contact", tags=["Contact & Inquiries"])
api_router.include_router(support.router, prefix="/support", tags=["Support & Helpdesk"])
api_router.include_router(messages.router, prefix="/messages", tags=["Direct Messages"])




