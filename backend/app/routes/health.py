"""
Health and status routes.
"""
import time
from fastapi import APIRouter
from app.models import HealthResponse
from app.config import get_settings

router = APIRouter(tags=["Health"])


@router.get("/")
async def root():
    """API root with basic info."""
    settings = get_settings()
    return {
        "message": f"{settings.app_name} Backend API",
        "version": settings.app_version,
        "status": "operational"
    }


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    settings = get_settings()
    return HealthResponse(
        status="healthy",
        timestamp=time.time(),
        version=settings.app_version
    )
