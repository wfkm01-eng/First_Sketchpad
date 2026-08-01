#!/bin/bash

# Sketchpad Deployment Script
# This script automates the deployment workflow

set -e

echo "🎨 Sketchpad Deployment Script"
echo "=============================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${YELLOW}❌ Error: package.json not found. Please run this script from the project root.${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Step 1: Installing dependencies...${NC}"
npm install

echo -e "${BLUE}🔨 Step 2: Building application...${NC}"
npm run build

echo -e "${BLUE}✅ Step 3: Build complete!${NC}"
echo -e "${GREEN}The application has been built to ./dist/${NC}"

# Check if dist/index.html exists
if [ -f "dist/index.html" ]; then
    echo -e "${GREEN}✓ dist/index.html created successfully${NC}"
    SIZE=$(du -sh dist/index.html | cut -f1)
    echo -e "${GREEN}✓ File size: $SIZE${NC}"
else
    echo -e "${YELLOW}❌ Warning: dist/index.html not found${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}🚀 Deployment Options:${NC}"
echo "1. GitHub Actions will automatically deploy on push to main"
echo "2. Go to Settings → Pages → Source → select 'GitHub Actions'"
echo "3. Your app will be live at: https://wfkm01-eng.github.io/First_Sketchpad/"
echo ""
echo -e "${GREEN}✨ Deployment script completed successfully!${NC}"
