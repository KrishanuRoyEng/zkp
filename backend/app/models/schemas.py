"""
Pydantic models for request/response validation.
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ============ Registry Models ============

class PublicKeyRegistration(BaseModel):
    """Request model for registering a public key."""
    user_id: str = Field(..., min_length=1, max_length=100, description="Unique user identifier")
    public_key: str = Field(..., min_length=64, max_length=256, description="Hex-encoded public key")


class RegistrationResponse(BaseModel):
    """Response model for registration."""
    success: bool
    user_id: Optional[str] = None
    error: Optional[str] = None


class KeysResponse(BaseModel):
    """Response model for listing keys."""
    keys: list[str]
    count: int


class MerkleRootResponse(BaseModel):
    """Response model for Merkle root."""
    merkle_root: Optional[str]


class MerklePathResponse(BaseModel):
    """Response model for Merkle path."""
    path_elements: List[str]
    path_indices: List[int]
    root: str


# ============ Poll Models ============

class OptionModel(BaseModel):
    id: int
    text: str

class PollBase(BaseModel):
    question: str
    description: Optional[str] = None

class PollCreate(PollBase):
    options: List[str] = Field(..., min_items=2, description="List of option texts")

class PollResponse(PollBase):
    id: int
    created_at: float
    vote_count: int

class PollDetail(PollResponse):
    options: List[OptionModel]


# ============ Voting Models ============

class VoteSubmission(BaseModel):
    """Request model for submitting a vote with ZK proof."""
    poll_id: int = Field(..., description="ID of the poll being voted on")
    option_id: int = Field(..., description="ID of the selected option")
    nullifier: str = Field(..., description="Unique nullifier to prevent double voting PER POLL")
    proof: str = Field(..., description="ZK proof of membership")


class VoteResponse(BaseModel):
    """Response model for vote submission."""
    success: bool
    vote_count: Optional[int] = None
    error: Optional[str] = None


class VoteResult(BaseModel):
    """Single vote result."""
    option_id: int
    count: int


class ResultsResponse(BaseModel):
    """Response model for aggregated results."""
    poll_id: int
    total_votes: int
    results: list[VoteResult]


# ============ Proof Models ============

class ProofRequest(BaseModel):
    """Request model for proof generation."""
    user_id: str
    commitment: str


class ProofResponse(BaseModel):
    """Response model for proof generation."""
    status: str
    message: str
    user_id: str
    commitment: str


# ============ Health Models ============

class HealthResponse(BaseModel):
    """Response model for health check."""
    status: str
    timestamp: float
    version: str
