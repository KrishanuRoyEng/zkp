#!/bin/bash

# Aura-ZKP Setup Script
# Installs dependencies for Frontend (Node), Backend (Python), and Circuits (Circom)

echo "🚀 Initializing Aura-ZKP Environment..."

# 1. Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js (v18+)."
    exit 1
else
    echo "✅ Node.js found: $(node -v)"
fi

# 2. Check Python
if ! command -v python &> /dev/null; then
    echo "❌ Python is not installed. Please install Python (3.10+)."
    exit 1
else
    echo "✅ Python found: $(python --version)"
fi

# 3. Install Frontend Dependencies
echo "📦 Installing Frontend Dependencies..."
cd frontend
if [ -f "package.json" ]; then
    npm install
else
    echo "⚠️  No package.json found in /frontend. Skipping install."
fi
cd ..

# 4. Install Backend Dependencies
echo "🐍 Installing Backend Dependencies..."
cd backend
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt
else
    echo "⚠️  No requirements.txt found in /backend. Skipping install."
fi
cd ..

# 5. Check Circom
if ! command -v circom &> /dev/null; then
    echo "⚠️  Circom not found. ZK circuits may not compile."
    echo "   See: https://docs.circom.io/getting-started/installation/"
else
    echo "✅ Circom found: $(circom --version)"
fi

echo "🎉 Setup Complete!"
