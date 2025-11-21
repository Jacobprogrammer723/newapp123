# Setup Guide - No Scripts Required

This guide shows you how to set up FlashForge 2045 **without using any bash or PowerShell scripts**. All steps use standard commands available on any platform.

---

## 🚀 Quick Setup (No Scripts)

### Step 1: Install Dependencies

```bash
npm install
```

That's it! This installs all required packages.

---

### Step 2: Create Environment File

**Windows:**
```cmd
copy .env.example .env
```

**macOS/Linux:**
```bash
cp .env.example .env
```

**Or manually:**
1. Copy `.env.example` to `.env`
2. Open `.env` in any text editor
3. Update the values (see Step 3)

---

### Step 3: Configure Environment Variables

Open `.env` and set these values:

#### For Supabase + Vercel (Recommended)

Get these from your Supabase project:

1. **DATABASE_URL** - Go to Supabase → Settings → Database → Copy "URI (Transaction mode)"
   ```
   DATABASE_URL="postgresql://postgres.[project]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
   ```

2. **DIRECT_URL** - Copy "URI (Session mode)"
   ```
   DIRECT_URL="postgresql://postgres.[project]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"
   ```

3. **NEXTAUTH_SECRET** - Generate a random string:
   ```bash
   # Windows (PowerShell):
   -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
   
   # macOS/Linux/Windows (Git Bash):
   openssl rand -base64 32
   
   # Or use any random string generator online
   ```

4. **NEXTAUTH_URL** - Your deployment URL (for Vercel: `https://your-app.vercel.app`)

5. **OPENAI_API_KEY** - Get from [OpenAI Platform](https://platform.openai.com/api-keys)

#### For Local Development

1. **DATABASE_URL** - Your local PostgreSQL connection:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/flashforge?schema=public"
   ```

2. **NEXTAUTH_SECRET** - Generate (same as above)

3. **NEXTAUTH_URL** - `http://localhost:3000`

4. **OPENAI_API_KEY** - Your OpenAI API key

---

### Step 4: Generate Prisma Client

```bash
npm run db:generate
```

This generates the Prisma Client for database access.

---

### Step 5: Set Up Database

#### Option A: Supabase (Recommended)

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Click "New Project"
   - Wait 2-3 minutes for setup

2. **Enable pgvector Extension**
   - In Supabase, go to **SQL Editor**
   - Run this SQL:
     ```sql
     CREATE EXTENSION IF NOT EXISTS vector;
     ```

3. **Push Database Schema**
   ```bash
   npm run db:push
   ```
   
   Or create a migration:
   ```bash
   npm run db:migrate
   ```

#### Option B: Local PostgreSQL

1. **Create Database**
   ```bash
   # Connect to PostgreSQL
   psql postgres
   
   # Create database
   CREATE DATABASE flashforge;
   
   # Connect to it
   \c flashforge
   
   # Enable pgvector
   CREATE EXTENSION vector;
   
   # Exit
   \q
   ```

2. **Push Schema**
   ```bash
   npm run db:push
   ```

---

### Step 6: Verify Setup

**Open Prisma Studio** (optional - visual database browser):
```bash
npm run db:studio
```

This opens a browser at `http://localhost:5555` where you can see your database tables.

---

### Step 7: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

---

## ✅ Setup Complete!

You should now be able to:
- ✅ Access the app at `http://localhost:3000`
- ✅ Sign up / Sign in
- ✅ Create decks and cards
- ✅ Use the tutor feature

---

## 🚀 Deploy to Production (No Scripts)

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/your-repo.git
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New..." → "Project"
   - Import your GitHub repository

3. **Add Environment Variables**
   - In Vercel project settings → Environment Variables
   - Add all variables from your `.env` file
   - Make sure to set them for "Production" environment

4. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes
   - Your app will be live!

5. **Run Database Migrations**
   ```bash
   # Install Vercel CLI
   npm install -g vercel
   
   # Login
   vercel login
   
   # Link project
   vercel link
   
   # Deploy migrations
   npx prisma migrate deploy
   ```

---

## 📝 All Manual Commands

Here's a complete list of all commands you need:

### Installation
```bash
npm install
```

### Environment Setup
```bash
# Copy env file (choose one based on your OS)
cp .env.example .env        # macOS/Linux
copy .env.example .env      # Windows CMD
# Then edit .env with your values
```

### Database Setup
```bash
npm run db:generate         # Generate Prisma Client
npm run db:push             # Push schema to database
npm run db:studio           # Open Prisma Studio (optional)
```

### Development
```bash
npm run dev                 # Start dev server
npm run build               # Build for production
npm start                   # Start production server
```

### Testing
```bash
npm run test                # Run tests
npm run test:watch          # Watch mode
npm run type-check          # TypeScript check
npm run lint                # Lint code
```

### Deployment
```bash
npm run build               # Build first
npm run db:migrate:deploy   # Deploy migrations (production)
```

---

## 🆘 Troubleshooting

### "Cannot find module" errors

```bash
# Clean install
rm -rf node_modules package-lock.json    # macOS/Linux
rmdir /s node_modules package-lock.json  # Windows CMD
npm install
```

### Database connection errors

- Check `DATABASE_URL` in `.env` is correct
- Verify database is running (for local) or Supabase project is active
- Test connection: `npx prisma db push`

### Prisma errors

```bash
# Regenerate Prisma Client
npm run db:generate
```

### Environment variables not working

- Make sure `.env` file exists in project root
- Restart your terminal/IDE after creating `.env`
- For Vercel: Add variables in project settings, then redeploy

---

## 📚 Next Steps

- **Local Development**: See [SETUP.md](./SETUP.md) for detailed local setup
- **Production Deployment**: See [DEPLOYMENT.md](./DEPLOYMENT.md) for full Vercel + Supabase guide
- **Quick Deploy**: See [DEPLOYMENT-QUICK.md](./DEPLOYMENT-QUICK.md) for condensed deployment guide

---

## 💡 Tips

1. **Use VS Code** or any code editor with terminal support
2. **Node.js** version 18+ required (check with `node --version`)
3. **npm** comes with Node.js (check with `npm --version`)
4. **Git** is optional for local dev, required for deployment

No bash, no PowerShell scripts - just standard npm and Node.js commands! 🎉

