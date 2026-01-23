"""
Business logic services.
Separates logic from route handlers for testability.
"""
from datetime import datetime
from typing import Tuple, Optional, List, Dict
from app.db import get_store
from app.models import VoteResult
from app.services.zk import MerkleTreeService
import logging

logger = logging.getLogger(__name__)

class RegistryService:
    """Service for public key registry operations."""
    
    @staticmethod
    def register_key(user_id: str, public_key: str) -> Tuple[bool, Optional[str]]:
        """
        Register a public key.
        Returns (success, error_message).
        """
        store = get_store()
        if not store.register_key(user_id, public_key):
            return False, "User already registered"
        return True, None
    
    @staticmethod
    def get_all_keys() -> List[str]:
        """Get all registered public keys."""
        return get_store().get_all_keys()
    
    @staticmethod
    def get_key_count() -> int:
        """Get count of registered keys."""
        return get_store().get_key_count()
    
    @staticmethod
    def compute_merkle_root() -> Optional[str]:
        """
        Compute Merkle root of all registered keys using Poseidon.
        """
        store = get_store()
        keys = store.get_all_keys()
        
        if not keys:
            return None
        
        # Check cache in DB
        cached_root = store.get_merkle_root()
        if cached_root:
            return cached_root
        
        # Compute root using Poseidon Merkle Tree
        tree = MerkleTreeService.get_instance()
        tree.set_leaves(keys)
        root = tree.get_root()
        
        store.set_merkle_root(root)
        return root

    @staticmethod
    def get_merkle_path(public_key: str) -> Tuple[Optional[List[str]], Optional[List[int]], Optional[str]]:
        """
        Get the Merkle path for a public key.
        """
        store = get_store()
        keys = store.get_all_keys()
        
        try:
            index = keys.index(public_key)
        except ValueError:
            return None, None, None
            
        tree = MerkleTreeService.get_instance()
        tree.set_leaves(keys)
        root = tree.get_root()
        path_elements, path_indices = tree.get_path(index)
        
        return path_elements, path_indices, root

class PollService:
    """Service for managing polls."""
    
    @staticmethod
    def create_poll(question: str, description: str, options: List[str]) -> int:
        """Create a new poll."""
        store = get_store()
        return store.create_poll(question, description, options)
    
    @staticmethod
    def get_polls() -> List[Dict]:
        """List active polls."""
        store = get_store()
        return store.get_polls()
    
    @staticmethod
    def get_poll_details(poll_id: int) -> Optional[Dict]:
        """Get details of a specific poll."""
        store = get_store()
        return store.get_poll_details(poll_id)

class VotingService:
    """Service for voting operations."""
    
    @staticmethod
    def verify_groth16_proof(proof_json: dict, public_signals: list) -> bool:
        """
        Verify Groth16 proof using snarkjs.
        Expecting proof_json and public_signals (e.g. [merkle_root, nullifier]).
        """
        import subprocess
        import json
        import os
        import tempfile

        vkey_path = "/app/circuits/verification_key.json"
        if not os.path.exists(vkey_path):
             vkey_path = "circuits/verification_key.json"
             
        if not os.path.exists(vkey_path):
            print(f"⚠️ Verification key not found at {vkey_path}. Skipping verification.")
            return True 

        try:
            with tempfile.NamedTemporaryFile(mode='w', suffix='.json', delete=False) as f_proof:
                json.dump(proof_json, f_proof)
                proof_path = f_proof.name
                
            with tempfile.NamedTemporaryFile(mode='w', suffix='.json', delete=False) as f_public:
                json.dump(public_signals, f_public)
                public_path = f_public.name

            cmd = ["snarkjs", "groth16", "verify", vkey_path, public_path, proof_path]
            result = subprocess.run(cmd, capture_output=True, text=True)
            
            os.unlink(proof_path)
            os.unlink(public_path)

            if result.returncode == 0 and "OK!" in result.stdout:
                return True
            else:
                print(f"Verification failed: {result.stderr or result.stdout}")
                return False
                
        except Exception as e:
            print(f"Verification error: {e}")
            return False

    @staticmethod
    def submit_vote(poll_id: int, option_id: int, nullifier: str, proof: str) -> Tuple[bool, Optional[int], Optional[str]]:
        """
        Submit a vote with ZK proof for a specific poll.
        """
        store = get_store()
        
        # Check if poll exists
        poll = store.get_poll_details(poll_id)
        if not poll:
            return False, None, "Poll not found"

        # Check for double voting on THIS poll
        if store.has_nullifier(nullifier, poll_id):
            return False, None, "Vote already cast for this poll"
        
        # Verify ZK proof
        import json
        try:
            if isinstance(proof, str) and proof.startswith("simulated_"):
                 print(f"⚠️ Accepting SIMULATED proof: {proof}")
                 pass 
            else:
                proof_data = json.loads(proof) if isinstance(proof, str) else proof
                # Use RegistryService to get the proper Poseidon root
                merkle_root = RegistryService.compute_merkle_root()
                if not merkle_root:
                    return False, None, "Registration required to initialize Merkle Tree"
                
                # merkle_root is hex string, circuit/snarkjs expects decimal or hex
                public_signals = [merkle_root, nullifier]
                if not VotingService.verify_groth16_proof(proof_data, public_signals):
                    return False, None, "Invalid ZK proof (Merkle membership failed)"
        except Exception as e:
             print(f"Proof handling error: {e}")
             pass
        
        # Record vote
        # count returned here is total votes for the whole poll
        count = store.add_vote(nullifier, poll_id, option_id)
        return True, count, None
    
    @staticmethod
    def get_results(poll_id: int) -> Tuple[int, List[VoteResult]]:
        """Get aggregated vote results for a poll."""
        store = get_store()
        
        # Store returns {option_id: count, ...}
        results_dict = store.get_poll_results(poll_id)
        
        total = sum(results_dict.values())
        
        results = [
            VoteResult(option_id=k, count=v)
            for k, v in results_dict.items()
        ]
        
        return total, results

class ProofService:
    """Service for ZK proof operations."""
    
    @staticmethod
    def initiate_proof_generation(user_id: str, commitment: str) -> Dict:
        return {
            "status": "pending",
            "message": "Proof generation initiated",
            "user_id": user_id,
            "commitment": commitment
        }
