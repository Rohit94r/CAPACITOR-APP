# 📊 Visual Flow Diagrams

## 1. Overall System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    MIDDLEWARE (Route Guard)                  │
│  • Checks if route is public                                │
│  • Validates authentication token                           │
│  • Redirects to /auth if needed                            │
└─────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                ▼                       ▼
        ┌───────────────┐       ┌──────────────┐
        │  Public Route │       │ Protected    │
        │  (Home Page)  │       │ Routes       │
        └───────────────┘       └──────────────┘
                                        │
                                        ▼
                            ┌──────────────────────┐
                            │  Authentication      │
                            │  Required            │
                            └──────────────────────┘
                                        │
                                        ▼
                            ┌──────────────────────┐
                            │  OTP Verification    │
                            │  (Email or Phone)    │
                            └──────────────────────┘
                                        │
                                        ▼
                            ┌──────────────────────┐
                            │  Access Granted      │
                            └──────────────────────┘
```

## 2. Login Flow with OTP

```
START
  │
  ▼
┌─────────────────────┐
│ User visits /auth   │
└─────────────────────┘
  │
  ▼
┌─────────────────────┐
│ Enter Email +       │
│ Password            │
└─────────────────────┘
  │
  ▼
┌─────────────────────┐
│ Click "Continue     │
│ to OTP"             │
└─────────────────────┘
  │
  ▼
┌─────────────────────────────────────┐
│ Choose OTP Method:                  │
│  ○ Email                            │
│  ○ Phone                            │
└─────────────────────────────────────┘
  │
  ▼
┌─────────────────────┐
│ Click "Send OTP"    │
└─────────────────────┘
  │
  ├──────────────┬──────────────┐
  ▼              ▼              ▼
┌──────┐    ┌──────┐      ┌──────┐
│Email │    │Phone │      │Server│
│ OTP  │    │ OTP  │      │ Gen  │
└──────┘    └──────┘      │ OTP  │
  │              │         └──────┘
  │              │              │
  └──────────────┴──────────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ User receives   │
        │ 6-digit OTP     │
        └─────────────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Enter OTP       │
        └─────────────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Click "Verify   │
        │ OTP"            │
        └─────────────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ OTP Valid?      │
        └─────────────────┘
          │           │
      YES │           │ NO
          ▼           ▼
    ┌─────────┐  ┌─────────┐
    │ Login   │  │ Show    │
    │ Success │  │ Error   │
    └─────────┘  └─────────┘
          │
          ▼
    ┌─────────────┐
    │ Redirect to │
    │ Dashboard   │
    └─────────────┘
          │
          ▼
        END
```

## 3. Community Verification Flow

```
START
  │
  ▼
┌─────────────────────┐
│ User logged in      │
└─────────────────────┘
  │
  ▼
┌─────────────────────┐
│ Navigate to         │
│ /community          │
└─────────────────────┘
  │
  ▼
┌─────────────────────┐
│ Check if verified?  │
└─────────────────────┘
  │           │
YES│           │NO
  │           ▼
  │   ┌──────────────────────┐
  │   │ Show Verification    │
  │   │ Form                 │
  │   └──────────────────────┘
  │           │
  │           ▼
  │   ┌──────────────────────┐
  │   │ Enter:               │
  │   │ • Name               │
  │   │ • College ID         │
  │   │ • College Email      │
  │   └──────────────────────┘
  │           │
  │           ▼
  │   ┌──────────────────────┐
  │   │ Click "Send OTP"     │
  │   └──────────────────────┘
  │           │
  │           ▼
  │   ┌──────────────────────┐
  │   │ Validate Email       │
  │   │ Domain               │
  │   │ (@atharvacoe.ac.in)  │
  │   └──────────────────────┘
  │           │
  │       VALID│
  │           ▼
  │   ┌──────────────────────┐
  │   │ Send OTP to          │
  │   │ College Email        │
  │   └──────────────────────┘
  │           │
  │           ▼
  │   ┌──────────────────────┐
  │   │ User checks email    │
  │   │ and gets OTP         │
  │   └──────────────────────┘
  │           │
  │           ▼
  │   ┌──────────────────────┐
  │   │ Enter 6-digit OTP    │
  │   └──────────────────────┘
  │           │
  │           ▼
  │   ┌──────────────────────┐
  │   │ Click "Verify OTP"   │
  │   └──────────────────────┘
  │           │
  │           ▼
  │   ┌──────────────────────┐
  │   │ Verify OTP           │
  │   └──────────────────────┘
  │           │
  │       VALID│
  │           ▼
  │   ┌──────────────────────┐
  │   │ Update Profile:      │
  │   │ • is_verified = true │
  │   │ • Save college info  │
  │   └──────────────────────┘
  │           │
  └───────────┘
              │
              ▼
      ┌──────────────────┐
      │ Community Access │
      │ Granted          │
      └──────────────────┘
              │
              ▼
      ┌──────────────────┐
      │ Can:             │
      │ • View posts     │
      │ • Create posts   │
      │ • Like posts     │
      │ • Comment        │
      └──────────────────┘
              │
              ▼
            END
```

## 4. Route Protection Flow

```
┌─────────────────────┐
│ User visits URL     │
└─────────────────────┘
          │
          ▼
┌─────────────────────┐
│ Middleware checks   │
│ URL path            │
└─────────────────────┘
          │
          ▼
┌─────────────────────────────────┐
│ Is it public path?              │
│ (/, /auth, /api/auth)           │
└─────────────────────────────────┘
    │                    │
  YES│                   │NO
    │                    ▼
    │            ┌──────────────────┐
    │            │ Check for token  │
    │            └──────────────────┘
    │                    │
    │              ┌─────┴─────┐
    │              │           │
    │          TOKEN        NO TOKEN
    │          EXISTS          │
    │              │           │
    │              ▼           ▼
    │        ┌─────────┐  ┌─────────────┐
    │        │ Allow   │  │ Redirect to │
    │        │ Access  │  │ /auth       │
    │        └─────────┘  └─────────────┘
    │              │
    └──────────────┘
                   │
                   ▼
           ┌──────────────┐
           │ Show Page    │
           └──────────────┘
```

## 5. Database Security Flow

```
┌─────────────────────────────────────┐
│ User tries to access community      │
└─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Database RLS Policy Check           │
└─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Query: SELECT * FROM profiles       │
│ WHERE id = auth.uid()               │
│ AND is_verified = TRUE              │
└─────────────────────────────────────┘
                │
        ┌───────┴───────┐
        │               │
    VERIFIED      NOT VERIFIED
        │               │
        ▼               ▼
┌──────────────┐  ┌──────────────┐
│ Allow:       │  │ Deny:        │
│ • View posts │  │ • View posts │
│ • Create     │  │ • Create     │
│ • Like       │  │ • Like       │
│ • Comment    │  │ • Comment    │
└──────────────┘  └──────────────┘
```

## 6. OTP Generation and Validation

```
┌─────────────────────────────────────┐
│ OTP Request Received                │
│ (Email or Phone)                    │
└─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Generate Random 6-digit OTP         │
│ Example: 123456                     │
└─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Set Expiry Time                     │
│ Current Time + 10 minutes           │
└─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Store in Memory:                    │
│ {                                   │
│   identifier: "user@email.com",     │
│   otp: "123456",                    │
│   expires: 1234567890,              │
│   type: "email"                     │
│ }                                   │
└─────────────────────────────────────┘
                │
        ┌───────┴───────┐
        │               │
    EMAIL           PHONE
        │               │
        ▼               ▼
┌──────────────┐  ┌──────────────┐
│ Send via     │  │ Send via     │
│ Gmail SMTP   │  │ Twilio SMS   │
└──────────────┘  └──────────────┘
        │               │
        └───────┬───────┘
                │
                ▼
┌─────────────────────────────────────┐
│ User receives OTP                   │
└─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ User submits OTP for verification   │
└─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Retrieve stored OTP from memory     │
└─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Check if OTP exists                 │
└─────────────────────────────────────┘
        │               │
    EXISTS          NOT EXISTS
        │               │
        ▼               ▼
┌──────────────┐  ┌──────────────┐
│ Check expiry │  │ Return error │
└──────────────┘  └──────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│ Is OTP expired?                     │
└─────────────────────────────────────┘
        │               │
    NOT EXPIRED     EXPIRED
        │               │
        ▼               ▼
┌──────────────┐  ┌──────────────┐
│ Compare OTP  │  │ Delete OTP   │
│ values       │  │ Return error │
└──────────────┘  └──────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│ OTP matches?                        │
└─────────────────────────────────────┘
        │               │
    MATCH           NO MATCH
        │               │
        ▼               ▼
┌──────────────┐  ┌──────────────┐
│ Delete OTP   │  │ Return error │
│ Return       │  │ Keep OTP     │
│ success      │  │              │
└──────────────┘  └──────────────┘
```

## 7. Security Layers

```
┌─────────────────────────────────────────────────────┐
│                    LAYER 1                          │
│              Frontend Middleware                    │
│         (Route Protection & Redirect)               │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                    LAYER 2                          │
│            Authentication System                    │
│          (Password + OTP Verification)              │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                    LAYER 3                          │
│           College Verification                      │
│      (Name + College ID + Email + OTP)              │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                    LAYER 4                          │
│          Database RLS Policies                      │
│        (Row Level Security Enforcement)             │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                    LAYER 5                          │
│           Email Domain Validation                   │
│         (Database Constraint Check)                 │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
                ┌───────────────┐
                │ SECURE ACCESS │
                └───────────────┘
```

## 8. Data Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  User    │────▶│ Frontend │────▶│   API    │────▶│ Database │
│ Browser  │     │  React   │     │  Routes  │     │ Supabase │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     ▲                                                     │
     │                                                     │
     └─────────────────────────────────────────────────────┘
                    Response with data

Flow Details:
1. User interacts with browser
2. React frontend processes request
3. API routes handle business logic
4. Database stores/retrieves data
5. Response sent back to user
```

---

These diagrams show the complete flow of your security implementation!
