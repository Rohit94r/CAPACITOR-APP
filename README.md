# Roomezes - Student Campus Platform

A comprehensive digital platform for campus living and daily services, built with Next.js and Supabase.

**Version**: 2.1.0 - Latest Update

## 🚀 Features

### Core Services
- **🍽️ Canteen Ordering**: Multi-canteen food ordering with Razorpay payment integration
- **🏠 Room Finder**: Find and list rooms near campus with advanced filtering
- **👥 Roommate Matching**: Connect with potential roommates based on preferences
- **🖨️ Printing Services**: Upload documents and schedule campus delivery
- **🧺 Laundry Services**: Book pickup and delivery with time slot selection

### Community & Social
- **💬 Community Hub**: Social features with posts, comments, likes, and image sharing
- **🚀 Project Friday**: Dedicated space for project showcases and collaboration
- **📌 Pin Posts**: Important announcements and discussions stay at the top
- **🔍 Advanced Filtering**: Filter content by type, skills, and preferences

### Management
- **👨‍💼 Admin Dashboard**: Complete management interface for all services
- **📊 Analytics**: Track orders, users, and service performance
- **🔐 User Verification**: College email verification system
- **💳 Payment Integration**: Secure Razorpay payment processing

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Payments**: Razorpay Integration
- **Notifications**: WhatsApp Cloud API, Nodemailer
- **Deployment**: Vercel-ready configuration

## 📋 Prerequisites

- Node.js 18+ and npm
- Supabase account and project
- Razorpay account (for payments)
- Gmail account (for email notifications)

## ⚡ Quick Start

### 1. Clone Repository
```bash
git clone <repository-url>
cd Roomezess
```

### 2. Install Dependencies
```bash
# Frontend dependencies
cd frontend
npm install
```

### 3. Environment Setup
Create `.env.local` in the frontend directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Razorpay Configuration
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Email Configuration
GMAIL_USER=your_gmail
GMAIL_PASS=your_app_password

# WhatsApp API (Optional)
WHATSAPP_ACCESS_TOKEN=your_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
```

### 4. Database Setup
Run the database migration in your Supabase SQL Editor:

```sql
-- Execute the complete schema
-- File: production_schema.sql
```

### 5. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📁 Project Structure

```
Roomezess/
├── frontend/
│   ├── src/
│   │   ├── app/                 # Next.js 14 App Router
│   │   │   ├── admin/          # Admin dashboard
│   │   │   ├── canteen/        # Food ordering
│   │   │   ├── community/      # Social features
│   │   │   ├── laundry/        # Laundry services
│   │   │   ├── printing/       # Printing services
│   │   │   ├── rooms/          # Room finder
│   │   │   └── api/            # API routes
│   │   ├── components/         # Reusable components
│   │   └── lib/               # Utilities and API clients
│   └── public/                # Static assets
├── backend/
│   └── supabase/              # Database schema and functions
├── docs/                      # Documentation files
└── database/                  # SQL migration files
```

## 🔧 Configuration

### Supabase Setup
1. Create a new Supabase project
2. Run `production_schema.sql` in SQL Editor
3. Configure RLS policies using `supabase_rls_policies.sql`
4. Set up storage buckets for images

### Razorpay Setup
1. Create Razorpay account
2. Get API keys from dashboard
3. Configure webhook endpoints (optional)

### Email Setup
1. Enable 2FA on Gmail account
2. Generate app-specific password
3. Use app password in environment variables

## 🚀 Deployment

### Vercel Deployment (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Environment Variables
Set all environment variables in your deployment platform:
- Vercel: Project Settings → Environment Variables
- Netlify: Site Settings → Environment Variables

## 📊 Database Schema

### Core Tables
- `profiles` - User profiles and verification
- `canteens` - Canteen information and menus
- `orders` - Order management with delivery details
- `rooms` - Room listings with filtering options
- `services` - Laundry and printing services
- `community_posts` - Social posts with images and pins

### Key Features
- **Row Level Security (RLS)** enabled
- **Real-time subscriptions** for live updates
- **Full-text search** capabilities
- **Image storage** with CDN delivery

## 🔐 Security Features

- **Email Verification**: College email domain validation
- **RLS Policies**: Database-level security
- **Input Validation**: Frontend and backend validation
- **Secure Payments**: Razorpay integration
- **Image Upload**: Secure file handling

## 📱 Mobile Responsiveness

- **Touch-friendly** interface design
- **Responsive** layouts for all screen sizes
- **Mobile-first** approach
- **PWA-ready** configuration

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact: roomezes5@gmail.com

## 🎯 Roadmap

- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Multi-college support
- [ ] AI-powered recommendations
- [ ] Integration with college systems

---

**Built with ❤️ for student communities**