"""Routes package."""
from .registry import router as registry_router
from .voting import router as voting_router
from .proof import router as proof_router
from .health import router as health_router
from .polls import router as polls_router

__all__ = ["registry_router", "voting_router", "proof_router", "health_router", "polls_router"]
