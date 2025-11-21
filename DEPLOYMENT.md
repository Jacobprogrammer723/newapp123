# Deployment Guide: Supabase + Vercel

This guide walks you through deploying FlashForge 2045 to **Supabase** (database) and **Vercel** (hosting).

**⏱️ Estimated Time: 10-15 minutes**

**💰 Cost: FREE** (using free tiers for development)

## 🚀 Quick Deploy (10 minutes)

### Prerequisites

- GitHub account
- Supabase account ([Sign up](https://supabase.com))
- Vercel account ([Sign up](https://vercel.com))
- OpenAI API key ([Get one](https://platform.openai.com/api-keys))

---

## Step 1: Set Up Supabase Database

### 1.1 Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click **"New Project"**
3. Fill in the details:
   - **Name**: `flashforge-2045` (or your preference)
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to your users
   - **Pricing Plan**: Free tier works for development

4. Wait 2-3 minutes for the project to be created

### 1.2 Get Your Database Connection String

1. In your Supabase project, go to **Settings** → **Database**
2. Scroll down to **"Connection string"**
3. Copy the **URI** connection string (it looks like):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```
4. Replace `[YOUR-PASSWORD]` with your database password
5. Save this - you'll need it for Vercel environment variables

### 1.3 Enable pgvector Extension

1. In Supabase, go to **SQL Editor**
2. Run this SQL command:
   ```sql
   -- Enable pgvector extension
   CREATE EXTENSION IF NOT EXISTS vector;
   
   -- Verify it's enabled
   SELECT * FROM pg_extension WHERE extname = 'vector';
   ```

### 1.4 Run Database Migrations

1. **Locally**, create a `.env.local` file:
   ```env
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres?pgbouncer=true&connection_limit=1"
   ```

2. Generate Prisma Client and push schema:
   ```bash
   npm run db:generate
   npx prisma db push
   ```

   Or create a migration:
   ```bash
   npx prisma migrate dev --name init
   npx prisma migrate deploy
   ```

3. **Optional**: Open Prisma Studio to verify:
   ```bash
   npm run db:studio
   ```

---

## Step 2: Push Code to GitHub

### 2.1 Initialize Git Repository

```bash
# Initialize git (if not already done)
git init

# Create .gitignore (if not exists)
cat >> .gitignore << 'EOF'
# Environment variables
.env
.env.local
.env*.local

# Node modules
node_modules/

# Build output
.next/
out/
dist/

# Prisma
prisma/migrations/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db
EOF

# Add all files
git add .

# Commit
git commit -m "Initial commit: FlashForge 2045"
```

### 2.2 Push to GitHub

1. Create a new repository on [GitHub](https://github.com/new)
2. Follow the instructions to push:
   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/flashforge-2045.git
   git branch -M main
   git push -u origin main
   ```

---

## Step 3: Deploy to Vercel

### 3.1 Import Project to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Click **"Import Git Repository"**
4. Select your GitHub repository
5. Click **"Import"**

### 3.2 Configure Build Settings

Vercel should auto-detect Next.js, but verify:

- **Framework Preset**: Next.js
- **Root Directory**: `./` (default)
- **Build Command**: `npm run build` (default)
- **Output Directory**: `.next` (default)
- **Install Command**: `npm install` (default)

### 3.3 Set Environment Variables

Before deploying, add these environment variables in Vercel:

1. Click **"Environment Variables"** section
2. Add each variable:

| Variable | Value | Notes |
|----------|-------|-------|
| `DATABASE_URL` | `postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres?pgbouncer=true&connection_limit=1` | From Supabase (use **Connection Pooling** URL) |
| `DIRECT_URL` | `postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres` | For migrations (direct connection) |
| `NEXTAUTH_SECRET` | `[GENERATE WITH: openssl rand -base64 32]` | Generate a random secret |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` | Your Vercel domain (update after first deploy) |
| `OPENAI_API_KEY` | `sk-...` | Your OpenAI API key |
| `REDIS_URL` | `redis://...` | Optional: Upstash Redis or similar |
| `NODE_ENV` | `production` | Environment setting |

**⚠️ Important for Supabase:**

- Use **Connection Pooling** URL for `DATABASE_URL` (port 6543 or with `?pgbouncer=true`)
- Use **Direct Connection** URL for `DIRECT_URL` (port 5432) - needed for migrations

**Get Supabase Connection Strings:**

1. Go to Supabase → Settings → Database
2. Under **Connection String**, use:
   - **URI (Transaction mode)** for `DATABASE_URL` (has `pgbouncer=true`)
   - **URI (Session mode)** for `DIRECT_URL` (direct connection, port 5432)

### 3.4 Deploy

1. Click **"Deploy"**
2. Wait 2-3 minutes for build to complete
3. Copy your deployment URL (e.g., `https://flashforge-2045.vercel.app`)

### 3.5 Update NEXTAUTH_URL

1. After first deploy, go back to **Settings** → **Environment Variables**
2. Update `NEXTAUTH_URL` to your actual Vercel domain
3. Redeploy (or wait for auto-redeploy)

---

## Step 4: Run Database Migrations on Production

### Option 1: Using Vercel CLI (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Link to your project
vercel link

# Run migrations
npx prisma migrate deploy
```

### Option 2: Using Supabase SQL Editor

1. In Supabase, go to **SQL Editor**
2. Run the migration SQL directly (get from `prisma/migrations/` folder)

### Option 3: GitHub Action (Advanced)

Create `.github/workflows/migrate.yml`:

```yaml
name: Database Migrations

on:
  push:
    branches: [main]
    paths:
      - 'prisma/migrations/**'

jobs:
  migrate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npx prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

---

## Step 5: Verify Deployment

### 5.1 Test the Application

1. Visit your Vercel URL: `https://your-app.vercel.app`
2. Create an account at `/auth/signup`
3. Create a deck at `/decks/new`
4. Add a card
5. Test the tutor at `/tutor`

### 5.2 Check Logs

1. In Vercel Dashboard → Your Project → **Logs**
2. Check for any errors or warnings
3. In Supabase → **Logs** → Check database connections

### 5.3 Verify Database

1. In Supabase → **Table Editor**
2. Verify tables were created:
   - User
   - Deck
   - Card
   - ReviewLog
   - Document
   - Chunk

---

## 🎯 Post-Deployment Configuration

### Enable Custom Domain (Optional)

1. In Vercel → Settings → **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions
4. Update `NEXTAUTH_URL` environment variable

### Set Up Redis (Optional, Recommended)

For production caching and rate limiting:

1. **Option 1: Upstash Redis** (Recommended for Vercel)
   - Go to [Upstash](https://upstash.com)
   - Create a Redis database
   - Copy connection string
   - Add as `REDIS_URL` in Vercel

2. **Option 2: Supabase Realtime** (Not Redis, but can use for some features)
   - Already included with Supabase

### Enable Monitoring

1. **Vercel Analytics**:
   - Go to Vercel → Settings → **Analytics**
   - Enable Vercel Analytics (free tier available)

2. **Error Tracking**:
   - Consider adding Sentry or similar
   - Add to `package.json` and configure

### Set Up Background Jobs

For document processing in production:

1. **Option 1: Vercel Cron Jobs**
   - Create `vercel.json` (already included)
   - Add cron job configurations

2. **Option 2: Queue Service**
   - Use Upstash Queue
   - Or Supabase Edge Functions

---

## 🔧 Troubleshooting

### Database Connection Errors

**Error**: `Can't reach database server`

**Solutions**:
- Verify `DATABASE_URL` uses connection pooling port (6543)
- Check Supabase project is active
- Verify password is correct in connection string
- Ensure IP allowlist is configured (Supabase → Settings → Database → Connection Pooling)

### pgvector Not Found

**Error**: `extension "vector" does not exist`

**Solution**:
1. Go to Supabase SQL Editor
2. Run: `CREATE EXTENSION IF NOT EXISTS vector;`
3. Verify: `SELECT * FROM pg_extension WHERE extname = 'vector';`

### Migration Errors

**Error**: `Migration failed`

**Solutions**:
- Ensure `DIRECT_URL` is set (uses port 5432, not pooled)
- Run migrations locally first to test
- Check Supabase logs for detailed errors
- Use Supabase SQL Editor to run SQL directly

### NextAuth Errors

**Error**: `NEXTAUTH_URL mismatch`

**Solutions**:
- Verify `NEXTAUTH_URL` matches your Vercel domain exactly
- Check for trailing slashes (should not have one)
- Ensure `NEXTAUTH_SECRET` is set
- Redeploy after changing environment variables

### Build Failures

**Error**: Build fails on Vercel

**Solutions**:
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify Node.js version (use 18+)
- Check for TypeScript errors: `npm run type-check`

### Environment Variables Not Working

**Solutions**:
- Verify variables are set for **Production** environment
- Redeploy after adding variables
- Check variable names match exactly (case-sensitive)
- Ensure no extra spaces in values

---

## 📊 Recommended Vercel Settings

### Build & Development Settings

- **Node.js Version**: 18.x (or latest LTS)
- **Framework Preset**: Next.js
- **Root Directory**: `./`
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### Environment Variables Priority

Vercel uses this order:
1. Production environment
2. Preview environment
3. Development environment

Set variables for the environment(s) you need.

### Function Settings

For API routes and serverless functions:

- **Max Duration**: 60 seconds (Hobby), 300 seconds (Pro)
- **Memory**: 1024 MB (default)
- **Region**: Auto or choose closest to Supabase region

---

## 🔐 Security Checklist

Before going to production:

- ✅ Use strong `NEXTAUTH_SECRET` (64+ characters)
- ✅ Enable HTTPS (automatic on Vercel)
- ✅ Use Supabase connection pooling (better security)
- ✅ Set up Supabase Row Level Security (RLS) policies
- ✅ Enable rate limiting (configured in code)
- ✅ Store all secrets in Vercel environment variables
- ✅ Enable Vercel authentication if using team account
- ✅ Review Supabase database access settings
- ✅ Set up monitoring and alerting
- ✅ Regular backups (Supabase handles this automatically)

---

## 🚀 Continuous Deployment

Once set up, Vercel automatically deploys:

- **Production**: Deploys from `main` branch
- **Preview**: Creates preview for each PR/branch

To deploy updates:

1. Push to GitHub: `git push origin main`
2. Vercel automatically builds and deploys
3. Wait 2-3 minutes
4. Check deployment status in Vercel dashboard

---

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Prisma with Supabase](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-supabase)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

## 💰 Cost Estimation

### Free Tier (Development)

- **Vercel**: Free (Hobby plan)
  - Unlimited personal projects
  - 100GB bandwidth/month
  
- **Supabase**: Free
  - 500MB database
  - 2GB bandwidth
  - 50,000 monthly active users

- **OpenAI**: Pay-as-you-go
  - $0.001-0.002 per 1K tokens (varies by model)

### Production Costs (Approximate)

- **Vercel Pro**: $20/month
- **Supabase Pro**: $25/month
- **OpenAI**: ~$5-50/month (depends on usage)
- **Upstash Redis**: $0.20/100K commands (free tier: 10K/day)

---

## ✅ Success Checklist

After deployment, verify:

- [ ] Application loads at Vercel URL
- [ ] Can sign up / sign in
- [ ] Can create decks and cards
- [ ] Tutor page works
- [ ] Database connection works
- [ ] Environment variables are set
- [ ] No errors in Vercel logs
- [ ] No errors in Supabase logs
- [ ] pgvector extension is enabled
- [ ] All tables created in Supabase

Congratulations! 🎉 Your FlashForge 2045 app is now live!

