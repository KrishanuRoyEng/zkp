"""
Polls API Routes.
"""
print("DEBUG: polls.py is being loaded!")
from fastapi import APIRouter, HTTPException
from typing import List

from app.models import PollCreate, PollResponse, PollDetail
from app.services import PollService

router = APIRouter(prefix="/polls", tags=["Polls"])

@router.get("", response_model=List[PollResponse])
async def list_polls():
    """List all available polls."""
    return PollService.get_polls()

@router.post("", response_model=PollResponse)
async def create_poll(poll: PollCreate):
    """Create a new poll."""
    poll_id = PollService.create_poll(
        question=poll.question,
        description=poll.description,
        options=poll.options
    )

    # Return created poll
    details = PollService.get_poll_details(poll_id)
    if not details:
        raise HTTPException(status_code=500, detail="Failed to create poll")
        
    return details

@router.get("/{poll_id}", response_model=PollDetail)
async def get_poll(poll_id: int):
    """Get details of a specific poll."""
    details = PollService.get_poll_details(poll_id)
    if not details:
        raise HTTPException(status_code=404, detail="Poll not found")
    return details
