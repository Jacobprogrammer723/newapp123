#!/bin/bash

# FlashForge 2045 Setup Script
# This script helps automate the initial setup process

set -e  # Exit on error

echo "🚀 FlashForge 2045 Setup Script"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Node.js
echo "📦 Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version 18+ required. Current: $(node -v)${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) found${NC}"
echo ""

# Check PostgreSQL
echo "🗄️  Checking PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠️  PostgreSQL is not installed. Please install PostgreSQL first.${NC}"
    echo "   Visit: https://www.postgresql.org/download/"
    exit 1
fi

echo -e "${GREEN}✅ PostgreSQL $(psql --version | cut -d' ' -f3) found${NC}"
echo ""

# Install dependencies
echo "📥 Installing dependencies..."
npm install

echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# Check for .env file
echo "🔧 Checking environment configuration..."
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating from .env.example...${NC}"
    
    if [ -f .env.example ]; then
        cp .env.example .env
        echo -e "${GREEN}✅ Created .env file${NC}"
        echo ""
        echo -e "${YELLOW}⚠️  Please edit .env and add:${NC}"
        echo "   1. DATABASE_URL with your PostgreSQL connection string"
        echo "   2. NEXTAUTH_SECRET (generate with: openssl rand -base64 32)"
        echo "   3. OPENAI_API_KEY (get from https://platform.openai.com/)"
        echo ""
        read -p "Press Enter after you've edited .env..."
    else
        echo -e "${RED}❌ .env.example not found. Please create .env manually.${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✅ .env file exists${NC}"
fi
echo ""

# Generate Prisma Client
echo "🔨 Generating Prisma Client..."
npm run db:generate

echo -e "${GREEN}✅ Prisma Client generated${NC}"
echo ""

# Check database connection
echo "🔌 Testing database connection..."
if psql "$DATABASE_URL" -c "SELECT 1;" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Database connection successful${NC}"
    
    # Enable pgvector extension
    echo "🔌 Enabling pgvector extension..."
    psql "$DATABASE_URL" -c "CREATE EXTENSION IF NOT EXISTS vector;" > /dev/null 2>&1 || {
        echo -e "${YELLOW}⚠️  Could not enable pgvector. This is okay if not installed.${NC}"
        echo "   Semantic search will use fallback methods."
    }
    
    # Push schema
    echo "📊 Pushing database schema..."
    npm run db:push
    
    echo -e "${GREEN}✅ Database schema created${NC}"
else
    echo -e "${YELLOW}⚠️  Could not connect to database.${NC}"
    echo "   Please check your DATABASE_URL in .env"
    echo "   You can run 'npm run db:push' manually after fixing the connection."
fi
echo ""

# Final summary
echo "================================"
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Ensure all environment variables are set in .env"
echo "2. Run: npm run dev"
echo "3. Visit: http://localhost:3000"
echo "4. Create an account and start learning!"
echo ""
echo "For detailed setup instructions, see README.md"
echo ""


