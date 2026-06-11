#!/bin/bash

# Budget Manager Frontend - Installation Script
# This script sets up the Angular frontend application

set -e

echo "================================"
echo "Budget Manager Frontend Setup"
echo "================================"
echo ""

# Check Node.js version
echo "Checking Node.js..."
node_version=$(node -v)
echo "✓ Node.js $node_version found"

# Check npm version
echo "Checking npm..."
npm_version=$(npm -v)
echo "✓ npm $npm_version found"

# Navigate to frontend directory
echo ""
echo "Installing dependencies..."
cd "$(dirname "$0")"

# Install npm packages
npm install

echo ""
echo "================================"
echo "✓ Installation Complete!"
echo "================================"
echo ""
echo "Next steps:"
echo "1. Ensure backend is running on http://localhost:3000"
echo "2. Start the dev server: npm start"
echo "3. Open http://localhost:4200 in your browser"
echo ""
echo "Available commands:"
echo "  npm start          - Start development server"
echo "  npm run build      - Build for development"
echo "  npm run build:prod - Build for production"
echo "  npm test           - Run tests"
echo ""
