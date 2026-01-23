"""
Service for Merkle Tree operations using Poseidon hash.
"""
from typing import List, Tuple, Optional
from circomlibpy import poseidon

class MerkleTree:
    """
    Merkle Tree implementation using Poseidon hash compatible with Circom.
    """
    
    def __init__(self, depth: int = 20):
        self.depth = depth
        self.leaves = []
        # Precompute zeros for each level
        self.zeros = [0] * (depth + 1)
        for i in range(depth):
            # poseidon([val1, val2])
            self.zeros[i+1] = poseidon([self.zeros[i], self.zeros[i]])
            
    def set_leaves(self, leaves: List[str]):
        """Set or update leaves of the tree."""
        # Convert hex strings to integers if necessary
        # However, it's better to keep them as integers for Poseidon
        self.leaves = []
        for leaf in leaves:
            if isinstance(leaf, str):
                if leaf.startswith("0x"):
                    self.leaves.append(int(leaf, 16))
                else:
                    # Try decimal if not hex
                    try:
                        self.leaves.append(int(leaf))
                    except ValueError:
                        # Fallback to hex if it looks like hex
                        self.leaves.append(int(leaf, 16))
            else:
                self.leaves.append(leaf)

    def get_root(self) -> str:
        """Compute and return the Merkle root as a hex string."""
        if not self.leaves:
            return hex(self.zeros[self.depth])
            
        nodes = self.leaves[:]
        # Pad with zeros to the next power of 2 OR just use zeros array
        # For simplicity in this implementation, we rebuild the tree
        curr_level = nodes
        for i in range(self.depth):
            next_level = []
            for j in range(0, len(curr_level), 2):
                left = curr_level[j]
                right = curr_level[j+1] if j+1 < len(curr_level) else self.zeros[i]
                next_level.append(poseidon([left, right]))
            curr_level = next_level
            
        return hex(curr_level[0])

    def get_path(self, index: int) -> Tuple[List[str], List[int]]:
        """
        Get the inclusion proof (path elements and indices) for a given leaf index.
        """
        if index < 0 or index >= len(self.leaves):
            raise ValueError("Index out of range")
            
        path_elements = []
        path_indices = []
        
        curr_index = index
        level_nodes = self.leaves[:]
        
        for i in range(self.depth):
            sibling_index = curr_index + 1 if curr_index % 2 == 0 else curr_index - 1
            
            if sibling_index < len(level_nodes):
                path_elements.append(hex(level_nodes[sibling_index]))
            else:
                path_elements.append(hex(self.zeros[i]))
                
            path_indices.append(curr_index % 2)
            
            # Compute next level
            next_level = []
            for j in range(0, len(level_nodes), 2):
                left = level_nodes[j]
                right = level_nodes[j+1] if j+1 < len(level_nodes) else self.zeros[i]
                next_level.append(poseidon([left, right]))
            
            level_nodes = next_level
            curr_index //= 2
            
        return path_elements, path_indices

class MerkleTreeService:
    """Singleton service for Merkle Tree operations."""
    
    _instance = None
    
    @classmethod
    def get_instance(cls, depth: int = 20):
        if cls._instance is None:
            cls._instance = MerkleTree(depth)
        return cls._instance
