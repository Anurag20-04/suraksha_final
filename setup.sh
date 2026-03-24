#!/bin/bash
# SURAKSHA — One-command setup
# Run: bash setup.sh

set -e
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo ""
echo "🛡️  SURAKSHA — Women Safety App Setup"
echo "======================================="
echo ""

# Check node
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found. Install it from https://nodejs.org${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js $(node -v)${NC}"

# Install backend deps
echo ""
echo -e "${YELLOW}📦 Installing backend dependencies...${NC}"
cd backend && npm install && cd ..
echo -e "${GREEN}✅ Backend ready${NC}"

# Install frontend deps
echo ""
echo -e "${YELLOW}📦 Installing frontend dependencies...${NC}"
cd frontend && npm install && cd ..
echo -e "${GREEN}✅ Frontend ready${NC}"

# Copy env files if not present
if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo ""
    echo -e "${YELLOW}⚠️  Created backend/.env from template${NC}"
    echo -e "${YELLOW}   → Edit it with your MongoDB, Cloudinary credentials${NC}"
fi

if [ ! -f frontend/.env ]; then
    cp frontend/.env.example frontend/.env
    echo -e "${YELLOW}⚠️  Created frontend/.env from template${NC}"
fi

echo ""
echo -e "${GREEN}🎉 Setup complete!${NC}"
echo ""
echo "Next steps:"
echo "  1. Edit backend/.env  → add MONGODB_URI and CLOUDINARY credentials"
echo "  2. Run backend:   cd backend  && npm run dev"
echo "  3. Run frontend:  cd frontend && npm start"
echo "  4. Open http://localhost:3000"
echo ""
echo "See README.md for Vercel + Render deployment instructions."
echo ""
