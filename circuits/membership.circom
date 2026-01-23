pragma circom 2.1.6;

include "circomlib/circuits/poseidon.circom";
include "circomlib/circuits/comparators.circom";
include "circomlib/circuits/switcher.circom";

/*
 * Merkle Tree Inclusion Proof Circuit
 * 
 * This circuit proves that a user's commitment exists in a Merkle tree
 * without revealing which leaf they own.
 * 
 * Inputs:
 *   - secret: User's secret (private)
 *   - nullifierHash: Public nullifier to prevent double voting
 *   - merkleRoot: Public root of the membership Merkle tree
 *   - pathElements[levels]: Sibling hashes along the path (private)
 *   - pathIndices[levels]: 0/1 indicating left/right at each level (private)
 * 
 * Outputs:
 *   - nullifierHash: Verified nullifier
 *   - merkleRoot: Verified root
 */

template MerkleTreeInclusionProof(levels) {
    // Private inputs
    signal input secret;
    signal input pathElements[levels];
    signal input pathIndices[levels];
    
    // Public inputs
    signal input nullifierHash;
    signal input merkleRoot;
    
    // Outputs (public)
    signal output verifiedNullifier;
    signal output verifiedRoot;
    
    // Compute commitment from secret
    component commitmentHasher = Poseidon(1);
    commitmentHasher.inputs[0] <== secret;
    signal commitment <== commitmentHasher.out;
    
    // Compute nullifier from secret
    component nullifierHasher = Poseidon(2);
    nullifierHasher.inputs[0] <== secret;
    nullifierHasher.inputs[1] <== 1; // Domain separator
    
    // Verify nullifier matches
    nullifierHash === nullifierHasher.out;
    
    // Merkle path verification
    component hashers[levels];
    component switchers[levels];
    
    signal levelHashes[levels + 1];
    levelHashes[0] <== commitment;
    
    for (var i = 0; i < levels; i++) {
        switchers[i] = Switcher();
        switchers[i].sel <== pathIndices[i];
        switchers[i].L <== levelHashes[i];
        switchers[i].R <== pathElements[i];
        
        hashers[i] = Poseidon(2);
        hashers[i].inputs[0] <== switchers[i].outL;
        hashers[i].inputs[1] <== switchers[i].outR;
        
        levelHashes[i + 1] <== hashers[i].out;
    }
    
    // Verify computed root matches provided root
    merkleRoot === levelHashes[levels];
    
    // Set outputs
    verifiedNullifier <== nullifierHash;
    verifiedRoot <== merkleRoot;
}

// Default instantiation with 20 levels (supports ~1M members)
component main {public [nullifierHash, merkleRoot]} = MerkleTreeInclusionProof(20);
