#!/usr/bin/env node

/**
 * Cross-platform Setup Script for FlashForge 2045
 * Works on Windows, macOS, and Linux
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkCommand(command) {
  try {
    execSync(command, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function getVersion(command) {
  try {
    return execSync(command, { encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

log('🚀 FlashForge 2045 - Cross-Platform Setup', 'blue');
log('==========================================\n', 'blue');

// Check Node.js
log('📦 Checking Node.js...');
if (!checkCommand('node --version')) {
  log('❌ Node.js is not installed. Please install Node.js 18+ first.', 'red');
  log('   Download: https://nodejs.org/', 'yellow');
  process.exit(1);
}

const nodeVersion = getVersion('node --version');
const nodeMajorVersion = parseInt(nodeVersion.replace('v', '').split('.')[0]);

if (nodeMajorVersion < 18) {
  log(`❌ Node.js version 18+ required. Current: ${nodeVersion}`, 'red');
  process.exit(1);
}

log(`✅ Node.js ${nodeVersion} found\n`, 'green');

// Check PostgreSQL (optional - not required for Supabase)
log('🗄️  Checking PostgreSQL...');
if (checkCommand('psql --version')) {
  const pgVersion = getVersion('psql --version');
  log(`✅ PostgreSQL ${pgVersion.split(' ')[2]} found\n`, 'green');
} else {
  log('⚠️  PostgreSQL not found (optional if using Supabase)\n', 'yellow');
}

// Install dependencies
log('📥 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  log('✅ Dependencies installed\n', 'green');
} catch (error) {
  log('❌ Failed to install dependencies', 'red');
  process.exit(1);
}

// Check for .env file
log('🔧 Checking environment configuration...');
const envPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), '.env.example');
const envSupabaseExamplePath = path.join(process.cwd(), '.env.supabase.example');

if (!fs.existsSync(envPath)) {
  log('⚠️  .env file not found. Creating...', 'yellow');
  
  let sourceFile = envExamplePath;
  if (fs.existsSync(envSupabaseExamplePath)) {
    log('   Using Supabase template (for production deployment)', 'blue');
    sourceFile = envSupabaseExamplePath;
  } else if (fs.existsSync(envExamplePath)) {
    sourceFile = envExamplePath;
  } else {
    log('❌ No .env.example file found', 'red');
    process.exit(1);
  }

  try {
    fs.copyFileSync(sourceFile, envPath);
    log('✅ Created .env file\n', 'green');
    log('⚠️  Please edit .env and add:', 'yellow');
    log('   1. DATABASE_URL (Supabase or local PostgreSQL)', 'yellow');
    log('   2. NEXTAUTH_SECRET (generate with: openssl rand -base64 32)', 'yellow');
    log('   3. OPENAI_API_KEY (get from https://platform.openai.com/)', 'yellow');
    log('   4. NEXTAUTH_URL (your deployment URL)', 'yellow');
    log('');
  } catch (error) {
    log('❌ Failed to create .env file', 'red');
    process.exit(1);
  }
} else {
  log('✅ .env file exists\n', 'green');
}

// Generate Prisma Client
log('🔨 Generating Prisma Client...');
try {
  execSync('npm run db:generate', { stdio: 'inherit' });
  log('✅ Prisma Client generated\n', 'green');
} catch (error) {
  log('⚠️  Prisma Client generation failed', 'yellow');
  log('   Make sure DATABASE_URL is set in .env', 'yellow');
  log('');
}

// Summary
log('==========================================', 'blue');
log('✅ Setup Complete!', 'green');
log('');
log('Next steps:', 'blue');
log('');
log('For Supabase + Vercel Deployment:', 'blue');
log('1. See DEPLOYMENT.md for full guide', 'yellow');
log('2. Or DEPLOYMENT-QUICK.md for quick start', 'yellow');
log('');
log('For Local Development:', 'blue');
log('1. Ensure DATABASE_URL in .env points to your database', 'yellow');
log('2. Enable pgvector: CREATE EXTENSION vector;', 'yellow');
log('3. Run: npm run db:push', 'yellow');
log('4. Run: npm run dev', 'yellow');
log('');
log('For detailed instructions, see README.md', 'blue');
log('');

