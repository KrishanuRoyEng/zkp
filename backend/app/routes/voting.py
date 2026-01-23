"""
Voting routes for vote submission and results.
"""
from fastapi import APIRouter
from app.models import (
    VoteSubmission,
    VoteResponse,
    ResultsResponse,
)
from app.services import VotingService

router = APIRouter(prefix="/vote", tags=["Voting"])


@router.post("/submit", response_model=VoteResponse)
async def submit_vote(vote: VoteSubmission):
    """Submit a vote with ZK proof."""
    success, count, error = VotingService.submit_vote(
        vote.poll_id,
        vote.option_id,
        vote.nullifier,
        vote.proof
    )
    
    if not success:
        return VoteResponse(success=False, error=error)
    
    return VoteResponse(success=True, vote_count=count)


@router.get("/results/{poll_id}", response_model=ResultsResponse)
async def get_results(poll_id: int):
    """Get aggregated vote results for a specific poll."""
    total, results = VotingService.get_results(poll_id)
    return ResultsResponse(
        poll_id=poll_id,
        total_votes=total,
        results=results
    )

