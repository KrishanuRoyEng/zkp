"""
Proofing routes for proof generation.
"""
from fastapi import APIRouter
from app.models import (
    ProofRequest,
    ProofResponse,
)
from app.services import ProofService

router = APIRouter(prefix="/proof", tags=["Proof"])


@router.post("/generate", response_model=ProofResponse)
async def generate_proof_request(request: ProofRequest):
    """Initiate proof generation (stub for ZK proof generation)."""
    result = ProofService.initiate_proof_generation(
        request.user_id,
        request.commitment
    )
    return ProofResponse(**result)