# FlashForge 2045 Setup Script for PowerShell (Windows)
# Run with: powershell -ExecutionPolicy Bypass -File scripts/setup.ps1

Write-Host "🚀 FlashForge 2045 - Windows Setup" -ForegroundColor Cyan
Write-Host "===================================`n" -ForegroundColor Cyan

# Check Node.js
Write-Host "📦 Checking Node.js..." -ForegroundColor White
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion found`n" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    Write-Host "   Download: https://nodejs.org/`n" -ForegroundColor Yellow
    exit 1
}

# Check npm
Write-Host "📦 Checking npm..." -ForegroundColor White
try {
    $npmVersion = npm --version
    Write-Host "✅ npm $npmVersion found`n" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not installed.`n" -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "📥 Installing dependencies..." -ForegroundColor White
try {
    npm install
    Write-Host "✅ Dependencies installed`n" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install dependencies`n" -ForegroundColor Red
    exit 1
}

# Check for .env file
Write-Host "🔧 Checking environment configuration..." -ForegroundColor White
$envPath = ".\.env"
$envExamplePath = ".\.env.example"
$envSupabaseExamplePath = ".\.env.supabase.example"

if (-not (Test-Path $envPath)) {
    Write-Host "⚠️  .env file not found. Creating...`n" -ForegroundColor Yellow
    
    if (Test-Path $envSupabaseExamplePath) {
        Write-Host "   Using Supabase template (for production deployment)" -ForegroundColor Blue
        Copy-Item $envSupabaseExamplePath $envPath
    } elseif (Test-Path $envExamplePath) {
        Copy-Item $envExamplePath $envPath
    } else {
        Write-Host "❌ No .env.example file found`n" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✅ Created .env file`n" -ForegroundColor Green
    Write-Host "⚠️  Please edit .env and add:" -ForegroundColor Yellow
    Write-Host "   1. DATABASE_URL (Supabase or local PostgreSQL)" -ForegroundColor Yellow
    Write-Host "   2. NEXTAUTH_SECRET (generate with: openssl rand -base64 32)" -ForegroundColor Yellow
    Write-Host "   3. OPENAI_API_KEY (get from https://platform.openai.com/)`n" -ForegroundColor Yellow
} else {
    Write-Host "✅ .env file exists`n" -ForegroundColor Green
}

# Generate Prisma Client
Write-Host "🔨 Generating Prisma Client..." -ForegroundColor White
try {
    npm run db:generate
    Write-Host "✅ Prisma Client generated`n" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Prisma Client generation failed" -ForegroundColor Yellow
    Write-Host "   Make sure DATABASE_URL is set in .env`n" -ForegroundColor Yellow
}

# Summary
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "✅ Setup Complete!`n" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host ""
Write-Host "For Supabase + Vercel Deployment:" -ForegroundColor Cyan
Write-Host "1. See DEPLOYMENT.md for full guide" -ForegroundColor Yellow
Write-Host ""
Write-Host "For Local Development:" -ForegroundColor Cyan
Write-Host "1. Set DATABASE_URL in .env" -ForegroundColor Yellow
Write-Host "2. Run: npm run db:push" -ForegroundColor Yellow
Write-Host "3. Run: npm run dev`n" -ForegroundColor Yellow

