"""
Aura-ZKP Backend - Main Application Entry Point

This is the FastAPI application factory that:
1. Initializes the app with metadata
2. Configures CORS middleware
3. Includes all route modules
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routes import registry_router, voting_router, proof_router, health_router


def create_app() -> FastAPI:
    """Application factory pattern."""
    settings = get_settings()
    
    app = FastAPI(
        title=settings.app_name,
        description="Backend for Zero-Knowledge Proof Voting System",
        version=settings.app_version,
        docs_url="/docs",
        redoc_url="/redoc",
    )
    
    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Include routers
    app.include_router(health_router)
    app.include_router(registry_router)
    app.include_router(voting_router)
    app.include_router(proof_router)
    
    return app


# Create app instance
app = create_app()


if __name__ == "__main__":
    import uvicorn
    settings = get_settings()
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug
    )
