#!/bin/bash
set -e

echo "🔒 Compiling Circuits..."

# Ensure output directory exists
mkdir -p circuits/build

if [ ! -f "circuits/membership.circom" ]; then
    echo "❌ Error: membership.circom not found!"
    exit 1
fi

# Compile circuit
circom circuits/membership.circom --r1cs --wasm --sym -o circuits/build

# Setup Trusted Setup (Phase 1 - Powers of Tau)
# Note: In production you would use a pre-computed ptau file (e.g. from Hermez)
# We will generate a quick one for testing (unsafe for prod, technically)
if [ ! -f "circuits/build/pot12_final.ptau" ]; then
    echo "⚡ Generating Powers of Tau (Phase 1)..."
    snarkjs powersoftau new bn128 12 circuits/build/pot12_0000.ptau -v
    snarkjs powersoftau contribute circuits/build/pot12_0000.ptau circuits/build/pot12_0001.ptau --name="First contribution" -v -e="random text"
    snarkjs powersoftau prepare phase2 circuits/build/pot12_0001.ptau circuits/build/pot12_final.ptau -v
fi

# Setup Phase 2
echo "⚡ Generating Verification Key (Phase 2)..."
snarkjs groth16 setup circuits/build/membership.r1cs circuits/build/pot12_final.ptau circuits/build/membership_0000.zkey
snarkjs zkey contribute circuits/build/membership_0000.zkey circuits/build/membership_final.zkey --name="Second contribution" -v -e="more random text"
snarkjs zkey export verificationkey circuits/build/membership_final.zkey circuits/verification_key.json

echo "✅ Circuit Setup Complete!"
echo "   - WASM: circuits/build/membership_js/membership.wasm"
echo "   - Verification Key: circuits/verification_key.json"
