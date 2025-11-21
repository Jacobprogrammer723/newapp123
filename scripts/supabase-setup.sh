#!/bin/bash

# Supabase Setup Script for FlashForge 2045
# This script helps set up your project with Supabase

set -e

echo "🚀 FlashForge 2045 - Supabase Setup"
echo "===================================="
echo ""

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}📋 Prerequisites Checklist:${NC}"
echo "   ✓ Supabase account (https://supabase.com)"
echo "   ✓ Supabase project created"
echo "   ✓ Database connection string ready"
echo ""

# Check for Supabase CLI
if command -v supabase &> /dev/null; then
    echo -e "${GREEN}✅ Supabase CLI found${NC}"
else
    echo -e "${YELLOW}⚠️  Supabase CLI not found (optional)${NC}"
    echo "   Install with: npm install -g supabase"
fi
echo ""

# Check for .env file
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating...${NC}"
    
    if [ -f .env.supabase.example ]; then
        cp .env.supabase.example .env
        echo -e "${GREEN}✅ Created .env from .env.supabase.example${NC}"
    else
        echo -e "${RED}❌ .env.supabase.example not found${NC}"
        exit 1
    fi
fi

echo -e "${BLUE}📝 Next Steps:${NC}"
echo ""
echo "1. Get your Supabase connection strings:"
echo "   - Go to Supabase → Settings → Database"
echo "   - Copy 'Connection String' (URI)"
echo "   - Use 'Transaction' mode for DATABASE_URL"
echo "   - Use 'Session' mode for DIRECT_URL"
echo ""
echo "2. Update .env file with:"
echo "   - DATABASE_URL (Connection pooling URL)"
echo "   - DIRECT_URL (Direct connection URL)"
echo "   - NEXTAUTH_SECRET (generate with: openssl rand -base64 32)"
echo "   - OPENAI_API_KEY"
echo "   - NEXTAUTH_URL (your Vercel URL after deployment)"
echo ""
echo "3. Enable pgvector extension in Supabase:"
echo "   - Go to Supabase → SQL Editor"
echo "   - Run: CREATE EXTENSION IF NOT EXISTS vector;"
echo ""
echo "4. Run database migrations:"
echo "   npm run db:generate"
echo "   npx prisma db push"
echo ""
echo "5. Deploy to Vercel:"
echo "   - Push to GitHub"
echo "   - Import to Vercel"
echo "   - Add environment variables"
echo "   - Deploy!"
echo ""
echo -e "${GREEN}📚 For detailed instructions, see DEPLOYMENT.md${NC}"
echo ""


