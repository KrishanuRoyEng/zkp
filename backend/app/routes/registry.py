"""
Registry routes for public key management.
"""
from fastapi import APIRouter
from app.models import (
    PublicKeyRegistration,
    RegistrationResponse,
    KeysResponse,
    MerkleRootResponse,
    MerklePathResponse,
)
from app.services import RegistryService

router = APIRouter(prefix="/registry", tags=["Registry"])


@router.post("/register", response_model=RegistrationResponse)
async def register_public_key(registration: PublicKeyRegistration):
    """Register a public key for a user."""
    success, error = RegistryService.register_key(
        registration.user_id,
        registration.public_key
    )
    
    if not success:
        return RegistrationResponse(success=False, error=error)
    
    return RegistrationResponse(success=True, user_id=registration.user_id)


@router.get("/keys", response_model=KeysResponse)
async def get_all_keys():
    """Get all registered public keys."""
    keys = RegistryService.get_all_keys()
    return KeysResponse(keys=keys, count=len(keys))


@router.get("/merkle-root", response_model=MerkleRootResponse)
async def get_merkle_root():
    """Get current Merkle root of all registered keys."""
    root = RegistryService.compute_merkle_root()
    return MerkleRootResponse(merkle_root=root)


@router.get("/path/{commitment}", response_model=MerklePathResponse)
async def get_merkle_path(commitment: str):
    """Get Merkle path for a commitment."""
    path_elements, path_indices, root = RegistryService.get_merkle_path(commitment)
    if path_elements is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Commitment not found")
        
    return MerklePathResponse(
        path_elements=path_elements,
        path_indices=path_indices,
        root=root
    )
