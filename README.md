# FlashForge 2045

Production-grade Next.js 15 + TypeScript + Tailwind + shadcn/ui + Prisma + PostgreSQL flashcard application with AI-powered features.

## Features

- 🤖 AI-powered document parsing and card generation
- 📚 SRS (Spaced Repetition System) with SM-2 and Adaptive modes
- 🔍 Semantic search with pgvector
- 📄 Multi-format document support (PDF, DOCX, Markdown, Plaintext)
- 🎨 Futuristic 2045 UX design
- 🔒 Enterprise-grade security and validation
- ⚡ High-performance with caching and background jobs

## Quick Start

**New to the project?** Choose your path:

### 🚀 Deploy to Production (Recommended)

**Option 1: Supabase + Vercel** (10 minutes) → See [DEPLOYMENT.md](./DEPLOYMENT.md) ⚡

- ✅ No local database setup needed
- ✅ Free hosting (Vercel + Supabase free tiers)
- ✅ Production-ready
- ✅ Automatic deployments from GitHub

**Quick deploy**: See [DEPLOYMENT-QUICK.md](./DEPLOYMENT-QUICK.md) for condensed guide

### 💻 Local Development

**Option 2: Local Setup** (5 minutes)

- **No scripts needed** → See [SETUP-NO-SCRIPTS.md](./SETUP-NO-SCRIPTS.md) ⚡
- **With scripts** → See [SETUP.md](./SETUP.md)
- **Automated setup**: `npm run setup` (works on all platforms)

## Prerequisites

### For Local Development

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- **PostgreSQL** 14+ with pgvector extension ([Installation guide](https://www.postgresql.org/download/))
- **Redis** (Optional, for caching and rate limiting - falls back to memory store if not available)
- **OpenAI API Key** (Required for AI features)

### For Production Deployment (Recommended)

- **GitHub account** (for version control)
- **Supabase account** ([Sign up free](https://supabase.com)) - Database hosting with pgvector
- **Vercel account** ([Sign up free](https://vercel.com)) - Next.js hosting
- **OpenAI API Key** (Required for AI features)

👉 **Want to deploy to production?** Jump to [DEPLOYMENT.md](./DEPLOYMENT.md) for Supabase + Vercel setup!

## Setup Guide

### Step 1: Clone and Install Dependencies

```bash
# Navigate to project directory
cd "New flashcard"

# Install dependencies
npm install
```

### Step 2: Set Up PostgreSQL Database

#### 2.1 Install PostgreSQL

**macOS (using Homebrew):**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download and install from [PostgreSQL official website](https://www.postgresql.org/download/windows/)

#### 2.2 Install pgvector Extension

The pgvector extension is required for semantic search functionality.

**macOS:**
```bash
brew install pgvector
```

**Ubuntu/Debian:**
```bash
# Add pgvector repository and install
# See: https://github.com/pgvector/pgvector#installation
```

**Docker (Recommended):**
```bash
docker run -d \
  --name postgres-pgvector \
  -e POSTGRES_PASSWORD=yourpassword \
  -e POSTGRES_DB=flashforge \
  -p 5432:5432 \
  pgvector/pgvector:pg16
```

#### 2.3 Create Database

```bash
# Connect to PostgreSQL
psql postgres

# Create database
CREATE DATABASE flashforge;

# Connect to the new database
\c flashforge

# Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

# Exit psql
\q
```

### Step 3: Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database Connection
DATABASE_URL="postgresql://username:password@localhost:5432/flashforge?schema=public"

# NextAuth Configuration
NEXTAUTH_SECRET="generate-a-random-secret-here-use-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI API (Required for AI features)
OPENAI_API_KEY="your-openai-api-key-here"

# Redis (Optional - for caching and rate limiting)
# If not provided, the app will use in-memory storage
REDIS_URL="redis://localhost:6379"

# Environment
NODE_ENV="development"

# Logging (Optional)
LOG_LEVEL="info"
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

**Get OpenAI API Key:**
1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Go to API Keys section
4. Create a new secret key
5. Copy and paste it into `.env`

### Step 4: Generate Prisma Client and Push Schema

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (creates tables)
npm run db:push

# Or use migrations for production
npm run db:migrate
```

**Verify Database Setup:**
```bash
# Open Prisma Studio to view your database
npm run db:studio
```

### Step 5: (Optional) Set Up Redis

Redis is optional but recommended for production. The app works without it but uses in-memory caching.

**macOS (using Homebrew):**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt install redis-server
sudo systemctl start redis
```

**Docker:**
```bash
docker run -d \
  --name redis \
  -p 6379:6379 \
  redis:alpine
```

**Verify Redis:**
```bash
redis-cli ping
# Should return: PONG
```

### Step 6: Run the Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### Step 7: Create Your First Account

1. Navigate to `http://localhost:3000`
2. Click "Sign Up" or go to `/auth/signup`
3. Create an account with your email and password
4. You'll be redirected to the dashboard

## Verification Checklist

After setup, verify everything is working:

- ✅ Database connection successful (check Prisma Studio: `npm run db:studio`)
- ✅ Application starts without errors
- ✅ Can sign up and sign in
- ✅ Can create a deck
- ✅ Can create a card
- ✅ Can access tutor page
- ✅ OpenAI API works (try uploading a document)

## Common Issues & Troubleshooting

### Database Connection Error

**Error:** `Can't reach database server`

**Solutions:**
- Verify PostgreSQL is running: `pg_isready` or `brew services list`
- Check DATABASE_URL in `.env` has correct credentials
- Ensure PostgreSQL is listening on port 5432
- Check firewall settings

### pgvector Extension Not Found

**Error:** `extension "vector" does not exist`

**Solutions:**
- Install pgvector extension (see Step 2.2)
- For Docker: Use `pgvector/pgvector` image
- Verify with: `psql -d flashforge -c "CREATE EXTENSION vector;"`

### Prisma Client Generation Fails

**Error:** `Prisma Client did not initialize yet`

**Solutions:**
```bash
# Regenerate Prisma Client
rm -rf node_modules/.prisma
npm run db:generate
```

### Redis Connection Error

**Note:** This is not critical. The app will fall back to in-memory storage.

**To fix:**
- Verify Redis is running: `redis-cli ping`
- Check REDIS_URL in `.env`
- Or remove REDIS_URL to use memory store

### OpenAI API Errors

**Error:** `OpenAI API key is invalid`

**Solutions:**
- Verify OPENAI_API_KEY in `.env`
- Check your OpenAI account has credits
- Ensure API key has proper permissions

### Module Not Found Errors

**Error:** `Cannot find module '@...'`

**Solutions:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Or if using TypeScript path aliases, restart your IDE
```

## Development Workflow

### Running Tests

```bash
# Run all tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Database Migrations

```bash
# Create a new migration
npm run db:migrate

# Reset database (development only)
npx prisma migrate reset

# View database in Prisma Studio
npm run db:studio
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## Production Deployment

### 🚀 Recommended: Supabase + Vercel

**Why Supabase + Vercel?**

- ✅ **Free tiers** for both services (perfect for getting started)
- ✅ **Zero configuration** - works out of the box
- ✅ **Automatic deployments** from GitHub
- ✅ **Built-in pgvector support** (semantic search ready)
- ✅ **Connection pooling** handled automatically
- ✅ **Global CDN** via Vercel
- ✅ **Serverless functions** - scales automatically

**Quick Start:**

1. See [DEPLOYMENT.md](./DEPLOYMENT.md) for full guide
2. Or [DEPLOYMENT-QUICK.md](./DEPLOYMENT-QUICK.md) for condensed version
3. Run `npm run setup:supabase` for interactive setup

### Environment Variables for Production

**For Supabase + Vercel:**

- `DATABASE_URL` - Supabase connection pooling URL (port 6543)
- `DIRECT_URL` - Supabase direct connection URL (port 5432, for migrations)
- `NEXTAUTH_SECRET` - Strong random secret (64+ characters)
- `NEXTAUTH_URL` - Your Vercel domain (e.g., `https://your-app.vercel.app`)
- `OPENAI_API_KEY` - Your OpenAI API key
- `REDIS_URL` - Production Redis URL (optional - use Upstash Redis)
- `NODE_ENV` - Set to `production`

**Get Supabase connection strings:**
- Go to Supabase → Settings → Database
- Copy **"URI (Transaction mode)"** for `DATABASE_URL`
- Copy **"URI (Session mode)"** for `DIRECT_URL`

### Database Setup for Production (Supabase)

1. **Enable pgvector extension** in Supabase SQL Editor:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```

2. **Run migrations:**
   ```bash
   # Option 1: Using Vercel CLI
   vercel login
   vercel link
   npx prisma migrate deploy
   
   # Option 2: Using GitHub Actions (automated)
   # Push to main branch - migrations run automatically
   ```

3. **Verify tables** in Supabase → Table Editor

### Build for Production

Vercel automatically builds on deployment. To test locally:

```bash
npm run build
npm start
```

### Alternative Hosting Platforms

- **Railway** - Easy PostgreSQL + Redis setup
- **Render** - PostgreSQL with pgvector support
- **AWS/GCP/Azure** - For enterprise deployments

### Security Checklist

- ✅ Use strong `NEXTAUTH_SECRET`
- ✅ Enable HTTPS in production
- ✅ Set up rate limiting
- ✅ Configure CORS properly
- ✅ Use environment variables (never commit secrets)
- ✅ Enable database SSL connections
- ✅ Set up monitoring and logging
- ✅ Regular security updates

## Project Structure

```
src/
  app/              # Next.js app router pages and API routes
    api/v1/        # Versioned API endpoints
    auth/          # Authentication pages
    dashboard/     # Main dashboard
    tutor/         # Study session interface
  components/
    2045/          # Futuristic UI components
    ui/            # Base UI components (shadcn/ui)
  core/
    domain/        # Domain models and types
    repositories/  # Data access layer
    schemas/       # Zod validation schemas
    services/      # Business logic layer
    utils/         # Utility functions
  infrastructure/
    auth/          # Authentication configuration
    errors/        # Error handling
    logging/       # Logging setup
    prisma/        # Prisma client
    rate-limit/    # Rate limiting
    validation/    # Input sanitization
  jobs/            # Background job handlers
  lib/             # Shared libraries and utilities
```

## Next Steps

After setup:

1. **Create your first deck** at `/decks/new`
2. **Add cards** manually or upload a document
3. **Start studying** at `/tutor`
4. **Explore features:**
   - AI-powered document parsing
   - Spaced repetition system
   - Semantic search
   - Review statistics

## Quick Reference

### Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:generate      # Generate Prisma Client
npm run db:push          # Push schema changes
npm run db:migrate       # Create migration
npm run db:studio        # Open Prisma Studio

# Testing & Quality
npm run test             # Run tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
npm run type-check       # TypeScript check
npm run lint             # Lint code
```

### Important Files

- `.env` - Environment variables (create from `.env.example`)
- `prisma/schema.prisma` - Database schema
- `SETUP.md` - Quick setup guide
- `scripts/setup.sh` - Automated setup script

## Support

For issues or questions:
- Check the [Troubleshooting](#common-issues--troubleshooting) section
- Review error logs in the console
- Check Prisma Studio for database issues
- Verify all environment variables are set correctly
- See [SETUP.md](./SETUP.md) for quick setup instructions

## License

This project is production-ready and follows enterprise best practices.

## Project Structure

- `src/core/` - Domain models, services, repositories, schemas
- `src/infrastructure/` - Database, logging, validation, auth, errors
- `src/features/` - Feature-specific modules
- `src/components/` - UI components
- `src/app/` - Next.js app router pages and API routes

## Testing

```bash
npm run test
npm run test:watch
npm run test:coverage
```

