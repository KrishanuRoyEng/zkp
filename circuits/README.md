# Aura-ZKP Circuits

Circom circuits for Zero-Knowledge membership proofs.

## Why Circom?

- **Industry Standard**: Used by Tornado Cash, Semaphore, zkSync
- **Groth16 Compatible**: Efficient proof generation
- **Battle-Tested**: Years of security audits
- **Rich Ecosystem**: circomlib for common primitives

---

## Circuit: `membership.circom`

### Purpose
Proves a user's commitment exists in a Merkle tree without revealing which leaf.

### Inputs

| Input | Type | Visibility | Description |
|-------|------|------------|-------------|
| `secret` | field | Private | User's secret value |
| `pathElements[20]` | field[] | Private | Sibling hashes in Merkle path |
| `pathIndices[20]` | bits | Private | Left/right direction at each level |
| `nullifierHash` | field | Public | Derived nullifier (prevents double use) |
| `merkleRoot` | field | Public | Root of the membership tree |

### Outputs

| Output | Type | Description |
|--------|------|-------------|
| `verifiedNullifier` | field | Confirmed nullifier |
| `verifiedRoot` | field | Confirmed Merkle root |

---

## How It Works

```
1. Commitment = Poseidon(secret)
2. Nullifier = Poseidon(secret, 1)  // Domain-separated
3. Verify: nullifierHash === Nullifier
4. Walk Merkle path from commitment to root
5. Verify: computed root === merkleRoot
```

---

## Dependencies

Requires `circomlib`:
```bash
npm install circomlib
```

Used components:
- `poseidon.circom` - Efficient ZK-friendly hash
- `comparators.circom` - Equality checks
- `switcher.circom` - Conditional path selection

---

## Compilation (when ready)

```bash
# Compile circuit
circom membership.circom --r1cs --wasm --sym

# Generate proving key (trusted setup required)
snarkjs groth16 setup membership.r1cs pot12_final.ptau membership_0000.zkey

# Export verification key
snarkjs zkey export verificationkey membership_0000.zkey verification_key.json
```

---

## Security Notes

- **20 levels** = supports ~1M members
- **Poseidon hash** = ~8x faster than Pedersen in ZK
- **Nullifier** = deterministic from secret, prevents reuse
- **No identity revelation** = only proves "I'm in the set"
