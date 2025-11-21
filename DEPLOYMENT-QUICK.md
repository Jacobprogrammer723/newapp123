# 🚀 Quick Deploy: Supabase + Vercel (No Scripts Required)

All commands work on Windows, macOS, and Linux!

## Step 1: Supabase (Database)

1. **Create Project**: [supabase.com](https://supabase.com) → New Project
2. **Enable pgvector**: SQL Editor → Run `CREATE EXTENSION vector;`
3. **Get Connection String**: Settings → Database → Copy URI

## Step 2: Install & Configure

```bash
# Install dependencies (works everywhere)
npm install

# Create environment file
cp .env.example .env        # macOS/Linux
copy .env.example .env      # Windows CMD

# Edit .env and add your Supabase connection strings
# Then generate Prisma Client
npm run db:generate
```

## Step 3: GitHub

```bash
git init
git add .
git commit -m "Initial commit"
# Push to GitHub (create repo on GitHub first)
git remote add origin https://github.com/yourusername/repo.git
git push -u origin main
```

## Step 4: Vercel (Hosting)

1. **Import**: [vercel.com](https://vercel.com) → Import Git Repository
2. **Environment Variables**:
   - `DATABASE_URL` - Supabase URI (Transaction mode/port 6543)
   - `DIRECT_URL` - Supabase URI (Session mode/port 5432)
   - `NEXTAUTH_SECRET` - `openssl rand -base64 32`
   - `NEXTAUTH_URL` - Your Vercel URL
   - `OPENAI_API_KEY` - Your OpenAI key
3. **Deploy**: Click Deploy

## Step 5: Run Migrations

```bash
# Install Vercel CLI (works on all platforms)
npm install -g vercel

# Login and link
vercel login
vercel link

# Deploy database migrations
npx prisma migrate deploy
```

## ✅ Done!

Your app is live at `https://your-app.vercel.app`

**Full guide**: See [DEPLOYMENT.md](./DEPLOYMENT.md)
**No scripts guide**: See [SETUP-NO-SCRIPTS.md](./SETUP-NO-SCRIPTS.md)


