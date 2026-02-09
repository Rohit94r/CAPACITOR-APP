# 📋 Step-by-Step Setup Checklist

## Pre-requisites
- [ ] Node.js installed
- [ ] Supabase account created
- [ ] Gmail account with 2FA enabled
- [ ] Code editor (VS Code recommended)

---

## Step 1: Environment Setup (5 minutes)

### 1.1 Configure Gmail App Password
- [ ] Go to Google Account → Security
- [ ] Enable 2-Factor Authentication
- [ ] Go to Security → App Passwords
- [ ] Select "Mail" and generate password
- [ ] Copy the 16-character password
- [ ] Save it for next step

### 1.2 Get Supabase Credentials
- [ ] Login to Supabase dashboard
- [ ] Go to Project Settings → API
- [ ] Copy Project URL
- [ ] Copy anon/public key
- [ ] Copy service_role key
- [ ] Save all three values

### 1.3 Update .env.local File
- [ ] Open `frontend/.env.local`
- [ ] Replace `your_supabase_url` with your Supabase URL
- [ ] Replace `your_supabase_anon_key` with anon key
- [ ] Replace `your_service_role_key` with service role key
- [ ] Replace `your_gmail` with your Gmail address
- [ ] Replace `your_app_password` with Gmail app password
- [ ] Save the file

**Example:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
GMAIL_USER=yourname@gmail.com
GMAIL_PASS=abcd efgh ijkl mnop
```

---

## Step 2: Database Setup (3 minutes)

### 2.1 Run Migration
- [ ] Open Supabase dashboard
- [ ] Go to SQL Editor
- [ ] Click "New Query"
- [ ] Open file: `database/add_verification_security.sql`
- [ ] Copy entire contents
- [ ] Paste into Supabase SQL Editor
- [ ] Click "Run"
- [ ] Wait for "Success" message

### 2.2 Verify Tables Created
- [ ] Go to Table Editor in Supabase
- [ ] Check `profiles` table has new columns:
  - [ ] `college_email`
  - [ ] `college_id`
  - [ ] `is_verified`
- [ ] Check new tables exist:
  - [ ] `community_comments`
  - [ ] `community_likes`

---

## Step 3: Install Dependencies (2 minutes)

### 3.1 Install Packages
```bash
cd frontend
npm install
```

- [ ] Open terminal
- [ ] Navigate to `frontend` folder
- [ ] Run `npm install`
- [ ] Wait for installation to complete
- [ ] Check for any errors

---

## Step 4: Run Application (1 minute)

### 4.1 Start Dev Server
```bash
npm run dev
```

- [ ] Run `npm run dev` in terminal
- [ ] Wait for "Ready" message
- [ ] Note the URL (usually http://localhost:3000)
- [ ] Keep terminal open

---

## Step 5: Testing (10 minutes)

### 5.1 Test Home Page Access
- [ ] Open browser
- [ ] Go to http://localhost:3000
- [ ] Home page should load without login
- [ ] ✅ Success if you see the home page

### 5.2 Test Protected Routes
- [ ] Click on "Rooms" button
- [ ] Should redirect to `/auth` page
- [ ] ✅ Success if redirected to login

### 5.3 Test Registration
- [ ] Click "Register here"
- [ ] Fill in all fields:
  - [ ] Full Name
  - [ ] Email
  - [ ] Phone (10 digits)
  - [ ] Password
- [ ] Click "Register"
- [ ] ✅ Success if account created

### 5.4 Test Login with Email OTP
- [ ] Go to `/auth` (if not already there)
- [ ] Enter your email and password
- [ ] Click "Continue to OTP"
- [ ] Select "Email" option
- [ ] Click "Send OTP"
- [ ] Check your email inbox
- [ ] Copy the 6-digit OTP
- [ ] Enter OTP in the form
- [ ] Click "Verify OTP"
- [ ] ✅ Success if logged in and redirected

### 5.5 Test Community Access
- [ ] After login, click "Community" in navigation
- [ ] Should see verification form
- [ ] ✅ Success if form is displayed

### 5.6 Test College Verification
- [ ] Fill in verification form:
  - [ ] Full Name: Your name
  - [ ] College ID: Any ID (e.g., 12345)
  - [ ] College Email: yourname@atharvacoe.ac.in
- [ ] Click "Send OTP"
- [ ] Check your college email
- [ ] Copy the 6-digit OTP
- [ ] Enter OTP in the form
- [ ] Click "Verify OTP"
- [ ] ✅ Success if verification completes

### 5.7 Test Community Features
- [ ] After verification, try creating a post
- [ ] Click "Create Post"
- [ ] Write some content
- [ ] Click "Post"
- [ ] ✅ Success if post is created
- [ ] Try liking a post
- [ ] ✅ Success if like works
- [ ] Try commenting on a post
- [ ] ✅ Success if comment works

---

## Step 6: Optional - Twilio SMS Setup

### 6.1 Create Twilio Account (if you want SMS OTP)
- [ ] Go to https://www.twilio.com
- [ ] Sign up for free account
- [ ] Verify your email
- [ ] Complete phone verification

### 6.2 Get Twilio Credentials
- [ ] Go to Twilio Console
- [ ] Copy Account SID
- [ ] Copy Auth Token
- [ ] Go to Phone Numbers
- [ ] Purchase a phone number (or use trial number)
- [ ] Copy the phone number

### 6.3 Update .env.local
- [ ] Add Twilio credentials to `.env.local`:
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```
- [ ] Save the file
- [ ] Restart dev server

### 6.4 Test Phone OTP
- [ ] Go to `/auth`
- [ ] Enter credentials
- [ ] Click "Continue to OTP"
- [ ] Select "Phone" option
- [ ] Click "Send OTP"
- [ ] Check your phone for SMS
- [ ] Enter OTP
- [ ] ✅ Success if OTP received and verified

**Note:** If Twilio is not configured, phone OTP will be logged to console.

---

## Troubleshooting

### Issue: OTP not received in email
**Solutions:**
- [ ] Check spam/junk folder
- [ ] Verify Gmail credentials in `.env.local`
- [ ] Check Gmail app password is correct
- [ ] Look at terminal console for errors
- [ ] Try regenerating Gmail app password

### Issue: Can't access community
**Solutions:**
- [ ] Ensure you're logged in
- [ ] Check college email domain is @atharvacoe.ac.in
- [ ] Verify database migration ran successfully
- [ ] Check browser console for errors
- [ ] Clear browser cache and cookies

### Issue: Protected routes not working
**Solutions:**
- [ ] Check middleware.ts file exists
- [ ] Verify token is in localStorage
- [ ] Clear browser cookies
- [ ] Restart dev server
- [ ] Check browser console for errors

### Issue: Database errors
**Solutions:**
- [ ] Verify migration ran successfully
- [ ] Check Supabase logs
- [ ] Ensure RLS policies are enabled
- [ ] Check table permissions
- [ ] Re-run migration if needed

---

## Final Checklist

### All Features Working:
- [ ] Home page accessible without login
- [ ] Protected routes require login
- [ ] Registration works
- [ ] Login with email OTP works
- [ ] Login with phone OTP works (or logs to console)
- [ ] Community requires verification
- [ ] College verification with OTP works
- [ ] Verified users can post
- [ ] Verified users can like
- [ ] Verified users can comment
- [ ] Unverified users cannot interact

### Security Verified:
- [ ] Random users cannot access features
- [ ] Community restricted to verified students
- [ ] OTP expires after 10 minutes
- [ ] Invalid OTP rejected
- [ ] College email domain validated
- [ ] Database RLS policies active

---

## 🎉 Congratulations!

If all checkboxes are checked, your implementation is complete!

**Your platform now has:**
- ✅ Public home page
- ✅ Protected features
- ✅ OTP authentication
- ✅ College verification
- ✅ Secure community
- ✅ Enhanced security

**Next Steps:**
1. Test thoroughly with different scenarios
2. Deploy to production (Vercel recommended)
3. Monitor OTP delivery rates
4. Collect user feedback
5. Add more features as needed

**Need Help?**
- Check `SECURITY_IMPLEMENTATION_GUIDE.md` for detailed info
- Check `QUICK_START.md` for quick reference
- Check console logs for errors
- Review Supabase logs for database issues

---

**Happy Coding! 🚀**
