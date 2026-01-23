#!/bin/bash
set -e

# Check dependencies
if ! command -v circom &> /dev/null; then
    echo "❌ Error: 'circom' not found. Please install it (https://docs.circom.io/getting-started/installation/)"
    exit 1
fi

if ! command -v snarkjs &> /dev/null; then
    echo "❌ Error: 'snarkjs' not found. Run 'npm install -g snarkjs'"
    exit 1
fi

# 0. Install Libraries
if [ ! -d "node_modules/circomlib" ]; then
    echo "Installing circomlib..."
    npm install circomlib
fi

# 1. Compile Circuit
echo "Compiling membership.circom..."
circom membership.circom --r1cs --wasm --sym -l node_modules

# 2. Trusted Setup (Powers of Tau)
# Force re-check if existing file is valid (must be > 1MB)
PTAU_DEGREE=14
PTAU_FILE="pot${PTAU_DEGREE}_final.ptau"

if [ -f "$PTAU_FILE" ]; then
    FILESIZE=$(stat -c%s "$PTAU_FILE" 2>/dev/null || stat -f%z "$PTAU_FILE" 2>/dev/null || echo 0)
    if [ "$FILESIZE" -lt 1000000 ]; then
        echo "⚠️  Existing $PTAU_FILE is invalid ($FILESIZE bytes). Removing..."
        rm "$PTAU_FILE"
    fi
fi

if [ ! -f "$PTAU_FILE" ]; then
    echo "Attempting to download Powers of Tau file (degree $PTAU_DEGREE)..."
    # Try Hermez ptau 14
    curl -L "https://storage.googleapis.com/zkevm/ptau/powersOfTau28_hez_final_${PTAU_DEGREE}.ptau" -o "$PTAU_FILE"
    
    # Check if download was successful
    FILESIZE=$(stat -c%s "$PTAU_FILE" 2>/dev/null || stat -f%z "$PTAU_FILE" 2>/dev/null || echo 0)
    if [ "$FILESIZE" -lt 1000000 ]; then
        echo "⚠️ Download failed. Generating a small local ptau for development..."
        rm -f "$PTAU_FILE"
        snarkjs powersoftau new bn128 $PTAU_DEGREE pot_0000.ptau -v
        snarkjs powersoftau contribute pot_0000.ptau pot_0001.ptau --name="Dev Contribution" -v -e="random seed"
        snarkjs powersoftau prepare phase2 pot_0001.ptau "$PTAU_FILE" -v
        rm pot_0000.ptau pot_0001.ptau
    fi
fi

# 3. Generate ZKey
echo "Generating ZKey..."
snarkjs groth16 setup membership.r1cs "$PTAU_FILE" membership_0000.zkey

# 4. Export Verification Key
echo "Exporting Verification Key..."
snarkjs zkey export verificationkey membership_0000.zkey verification_key.json

# 5. Move Artifacts to Frontend
echo "Moving artifacts to frontend/public/circuits..."
mkdir -p ../frontend/public/circuits
cp membership_js/membership.wasm ../frontend/public/circuits/
cp membership_0000.zkey ../frontend/public/circuits/
cp verification_key.json ../frontend/public/circuits/

echo "Done! Circuits are ready for the frontend."
