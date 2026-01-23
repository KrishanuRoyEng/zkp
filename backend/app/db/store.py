"""
In-memory data store.
Replace with database in production.
"""
from typing import Dict, List, Optional
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Vote:
    """Vote record."""
    nullifier: str
    vote_option: int
    timestamp: float


class InMemoryStore:
    """
    In-memory data store for development.
    
    In production, replace with:
    - PostgreSQL for persistent storage
    - Redis for caching
    """
    
    def __init__(self):
        self._public_keys: Dict[str, str] = {}
        self._votes: List[Vote] = []
        self._merkle_root: Optional[str] = None
    
    # Registry operations
    def register_key(self, user_id: str, public_key: str) -> bool:
        """Register a public key. Returns False if user already exists."""
        if user_id in self._public_keys:
            return False
        self._public_keys[user_id] = public_key
        self._merkle_root = None  # Invalidate cached root
        return True
    
    def get_all_keys(self) -> List[str]:
        """Get all registered public keys."""
        return list(self._public_keys.values())
    
    def get_key_count(self) -> int:
        """Get count of registered keys."""
        return len(self._public_keys)
    
    def set_merkle_root(self, root: str) -> None:
        """Cache computed Merkle root."""
        self._merkle_root = root
    
    def get_merkle_root(self) -> Optional[str]:
        """Get cached Merkle root."""
        return self._merkle_root
    
    # Voting operations
    def has_nullifier(self, nullifier: str) -> bool:
        """Check if nullifier already exists (double vote attempt)."""
        return any(v.nullifier == nullifier for v in self._votes)
    
    def add_vote(self, nullifier: str, vote_option: int) -> int:
        """Add a vote. Returns new total count."""
        self._votes.append(Vote(
            nullifier=nullifier,
            vote_option=vote_option,
            timestamp=datetime.now().timestamp()
        ))
        return len(self._votes)
    
    def get_vote_count(self) -> int:
        """Get total vote count."""
        return len(self._votes)
    
    def get_results(self) -> Dict[int, int]:
        """Get aggregated results by option."""
        results: Dict[int, int] = {}
        for vote in self._votes:
            results[vote.vote_option] = results.get(vote.vote_option, 0) + 1
        return results


# Global store instance (singleton pattern)
_store = None


def get_store():
    """Get the global store instance."""
    global _store
    if _store is None:
        from app.config import get_settings
        settings = get_settings()
        
        if "sqlite" in settings.database_url:
            from app.db.store import InMemoryStore
            _store = InMemoryStore()
        else:
            from app.db.postgres import PostgresStore
            _store = PostgresStore()
            
    return _store
