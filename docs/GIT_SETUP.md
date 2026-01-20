# Git Setup and Deployment Guide

## Initial Git Setup

```bash
# Initialize Git repository
git init

# Add all files
git add .

# Initial commit
git commit -m "Initial commit: Roomezes v2.1.0 - Complete campus platform"

# Add remote repository
git remote add origin <your-repository-url>

# Push to main branch
git push -u origin main
```

## Commit Message Convention

Use conventional commits for better project management:

```bash
# Features
git commit -m "feat: add printing service with campus delivery"
git commit -m "feat: implement community post pinning"

# Bug fixes
git commit -m "fix: resolve delivery address validation error"
git commit -m "fix: update laundry booking phone integration"

# Documentation
git commit -m "docs: update README with deployment instructions"

# Refactor
git commit -m "refactor: organize database files structure"

# Style
git commit -m "style: improve mobile responsiveness"
```

## Deployment Sequence

### 1. Database Setup
```bash
# Run in Supabase SQL Editor
# 1. database/production_schema.sql
# 2. database/supabase_rls_policies.sql
# 3. database/complete_canteen_setup.sql
# 4. database/fix_delivery_address_column.sql
```

### 2. Environment Configuration
```bash
# Set up environment variables in deployment platform
# See README.md for complete list
```

### 3. Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

## Branch Strategy

```bash
# Main branch for production
main

# Development branch
git checkout -b develop

# Feature branches
git checkout -b feature/new-service
git checkout -b fix/bug-description
```

## Pre-commit Checklist

- [ ] All environment variables documented
- [ ] Database migrations tested
- [ ] Mobile responsiveness verified
- [ ] Payment integration working
- [ ] Email notifications functional
- [ ] Admin dashboard accessible
- [ ] All forms validated
- [ ] Error handling implemented