# 🚀 Commands Reference - Copy & Paste

## Quick Setup Commands

### 1. Navigate to Project
```bash
cd "C:\Users\Rohit\Desktop\Roomezes final web log in improve\Roomezess"
```

### 2. Install Dependencies
```bash
cd frontend
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Build for Production
```bash
npm run build
```

### 5. Start Production Server
```bash
npm start
```

---

## Environment Setup

### Create .env.local file
```bash
# Already created at: frontend/.env.local
# Edit with your credentials
```

### Example .env.local content:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
GMAIL_USER=yourname@gmail.com
GMAIL_PASS=abcd efgh ijkl mnop
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

---

## Database Migration

### SQL to run in Supabase SQL Editor:
```sql
-- Copy entire content from: database/add_verification_security.sql
-- Paste in Supabase SQL Editor
-- Click "Run"
```

---

## Testing URLs

### Local Development:
```
Home Page:        http://localhost:3000
Auth Page:        http://localhost:3000/auth
Community:        http://localhost:3000/community
Rooms:            http://localhost:3000/rooms
Canteen:          http://localhost:3000/canteen
```

---

## Git Commands (Optional)

### Initialize Git (if not already done):
```bash
git init
git add .
git commit -m "Added OTP and verification security features"
```

### Push to GitHub:
```bash
git remote add origin https://github.com/Rohit94r/Roomezess.git
git branch -M main
git push -u origin main
```

---

## Deployment Commands

### Deploy to Vercel:
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Deploy to Netlify:
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod
```

---

## Troubleshooting Commands

### Clear npm cache:
```bash
npm cache clean --force
```

### Reinstall dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Check for updates:
```bash
npm outdated
```

### Update packages:
```bash
npm update
```

---

## Testing Commands

### Run linter:
```bash
npm run lint
```

### Fix linting issues:
```bash
npm run lint -- --fix
```

---

## Useful npm Scripts

### Development:
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

---

## Database Queries (Supabase SQL Editor)

### Check if migration ran successfully:
```sql
-- Check profiles table columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles';

-- Check if new tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('community_comments', 'community_likes');

-- Check RLS policies
SELECT tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('community_posts', 'community_comments', 'community_likes');
```

### Check verified users:
```sql
SELECT id, name, email, college_email, college_id, is_verified 
FROM profiles 
WHERE is_verified = true;
```

### Manually verify a user (for testing):
```sql
UPDATE profiles 
SET is_verified = true, 
    college_email = 'test@atharvacoe.ac.in',
    college_id = '12345'
WHERE email = 'your_test_email@gmail.com';
```

---

## API Testing (using curl or Postman)

### Test OTP Send (Email):
```bash
curl -X POST http://localhost:3000/api/auth/otp \
  -H "Content-Type: application/json" \
  -d '{"identifier":"test@gmail.com","type":"email"}'
```

### Test OTP Verify:
```bash
curl -X GET "http://localhost:3000/api/auth/otp?identifier=test@gmail.com&otp=123456"
```

### Test College Verification Send:
```bash
curl -X POST http://localhost:3000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"action":"send","name":"Test User","collegeId":"12345","collegeEmail":"test@atharvacoe.ac.in"}'
```

---

## File Locations Reference

### Configuration Files:
```
frontend/.env.local                          # Environment variables
frontend/next.config.js                      # Next.js config
frontend/tailwind.config.js                  # Tailwind config
frontend/tsconfig.json                       # TypeScript config
```

### Source Files:
```
frontend/src/app/auth/page.tsx               # Login page with OTP
frontend/src/app/community/page.tsx          # Community with verification
frontend/src/middleware.ts                   # Route protection
frontend/src/app/api/auth/otp/route.ts       # OTP API
frontend/src/app/api/auth/verify-otp/route.ts # Verification API
```

### Database Files:
```
database/add_verification_security.sql       # Migration file
database/production_schema.sql               # Main schema
```

### Documentation Files:
```
COMPLETE_IMPLEMENTATION.md                   # Complete overview
QUICK_START.md                               # Quick setup guide
SETUP_CHECKLIST.md                           # Step-by-step checklist
SECURITY_IMPLEMENTATION_GUIDE.md             # Detailed guide
IMPLEMENTATION_SUMMARY.md                    # Feature summary
FLOW_DIAGRAMS.md                             # Visual diagrams
COMMANDS.md                                  # This file
```

---

## Quick Reference

### Start Project:
```bash
cd frontend && npm run dev
```

### Check if running:
```
Visit: http://localhost:3000
```

### Stop Server:
```
Press: Ctrl + C
```

### View Logs:
```
Check terminal output
```

---

## Environment Variables Quick Check

### Check if variables are loaded:
```javascript
// In browser console (F12)
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
```

### Check in Node.js:
```javascript
// In API route
console.log('Gmail User:', process.env.GMAIL_USER);
```

---

## Common Issues & Solutions

### Issue: Port 3000 already in use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port
npm run dev -- -p 3001
```

### Issue: Module not found
```bash
npm install
```

### Issue: TypeScript errors
```bash
npm run build
```

### Issue: Environment variables not loading
```bash
# Restart dev server
# Ctrl + C, then npm run dev
```

---

## Backup Commands

### Backup database:
```bash
# In Supabase dashboard: Database → Backups
```

### Backup code:
```bash
git add .
git commit -m "Backup before changes"
git push
```

---

## Performance Commands

### Analyze bundle size:
```bash
npm run build
# Check .next/analyze folder
```

### Check for security vulnerabilities:
```bash
npm audit
npm audit fix
```

---

## Quick Test Sequence

```bash
# 1. Start server
cd frontend && npm run dev

# 2. Open browser
# Visit: http://localhost:3000

# 3. Test home page (should work)
# Click around, no login needed

# 4. Test protected route
# Click "Rooms" → Should redirect to /auth

# 5. Test login
# Enter credentials → Choose OTP → Verify

# 6. Test community
# Go to /community → Verify with college email

# 7. Success!
```

---

## All Done! 🎉

Your project is ready to run. Use these commands as needed!

**Quick Start:**
```bash
cd frontend
npm install
npm run dev
```

Then visit: http://localhost:3000

**Happy Coding!** 🚀
