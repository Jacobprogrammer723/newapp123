# Quick Setup Guide

This is a condensed version of the setup guide. See [README.md](./README.md) for detailed instructions.

**🚀 Want to deploy to production instead?** See [DEPLOYMENT.md](./DEPLOYMENT.md) for Supabase + Vercel setup!

## 🚀 Quick Start (5 minutes)

### Prerequisites Check

```bash
# Check Node.js version (need 18+)
node --version

# Check PostgreSQL is installed
psql --version

# Check if Redis is installed (optional)
redis-cli --version
```

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Environment File

```bash
# Create .env file
cat > .env << 'EOF'
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/flashforge?schema=public"

# NextAuth (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET="CHANGE_THIS_TO_A_RANDOM_SECRET"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI (get from https://platform.openai.com/api-keys)
OPENAI_API_KEY="your-openai-api-key-here"

# Redis (optional)
REDIS_URL="redis://localhost:6379"

# Environment
NODE_ENV="development"
EOF
```

**⚠️ Important:** Edit `.env` and replace:
- `DATABASE_URL` with your PostgreSQL credentials
- `NEXTAUTH_SECRET` with a generated secret (run: `openssl rand -base64 32`)
- `OPENAI_API_KEY` with your actual OpenAI API key

### 3. Set Up Database

```bash
# Create database (if not exists)
createdb flashforge

# Or using psql:
# psql postgres -c "CREATE DATABASE flashforge;"

# Connect and enable pgvector
psql flashforge -c "CREATE EXTENSION IF NOT EXISTS vector;"

# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push
```

### 4. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) and create an account!

## ✅ Verification

Run these commands to verify setup:

```bash
# 1. Check database connection
npm run db:studio
# Should open Prisma Studio in browser

# 2. Check TypeScript compilation
npm run type-check

# 3. Run tests
npm run test
```

## 🐳 Docker Quick Start (Alternative)

If you prefer Docker:

```bash
# Start PostgreSQL with pgvector
docker run -d \
  --name postgres-pgvector \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=flashforge \
  -p 5432:5432 \
  pgvector/pgvector:pg16

# Start Redis (optional)
docker run -d \
  --name redis \
  -p 6379:6379 \
  redis:alpine

# Wait a moment for databases to start, then:
# Update DATABASE_URL in .env to:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/flashforge?schema=public"

# Continue with Step 3 above
```

## ❌ Troubleshooting Quick Fixes

**Database connection error?**
```bash
# Check PostgreSQL is running
pg_isready

# Or restart it
brew services restart postgresql@14
```

**Prisma Client error?**
```bash
rm -rf node_modules/.prisma
npm run db:generate
```

**Module not found?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Redis connection error?**
- It's optional! The app works without Redis
- Remove `REDIS_URL` from `.env` to use memory store

## 📝 Next Steps

1. ✅ Setup complete
2. 🌐 Open http://localhost:3000
3. 👤 Create account at /auth/signup
4. 📚 Create your first deck at /decks/new
5. 📖 Start studying at /tutor

For detailed information, see [README.md](./README.md)

