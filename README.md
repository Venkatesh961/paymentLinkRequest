# Payoneer Payment Link Management System

A production-grade Next.js application for managing Payoneer payment link requests with role-based access control, wallet system, and complete authentication flow.

## 🚀 Features

### Authentication & Authorization
- **Secure login/registration** with email and password
- **Role-based access control** (Owner/Co-worker)
- **Protected routes** with middleware
- **JWT-based sessions** with Auth.js

### Payment Request Management
- **Create payment requests** with client details, description, currency, and optional amount
- **Supported currencies**: USD, GBP, EUR (Payoneer-compatible)
- **Request statuses**: Pending → Link Generated → Completed
- **Owner capabilities**:
  - View all payment requests
  - Manually add Payoneer payment links
  - Track team activity
- **Co-worker capabilities**:
  - Create payment requests
  - View own requests only
  - Mark requests as completed after payment

### Wallet System (Owner Only)
- **Currency-specific balance tracking** (USD, GBP, EUR)
- **Transaction history** with payment request details
- **Analytics dashboard** with completion rates and earnings
- **Professional Payoneer-inspired UI** with gradient cards

### Professional UI/UX
- **Responsive design** with Tailwind CSS
- **shadcn/ui components** for consistent design system
- **Real-time notifications** with toast messages
- **Loading states** and error handling
- **Status badges** with color coding
- **Copy-to-clipboard** functionality
- **Empty states** for better UX

## 📋 Tech Stack

- **Next.js 14+** (App Router)
- **TypeScript** (strict mode)
- **Prisma ORM** with PostgreSQL
- **Auth.js (NextAuth v5)** for authentication
- **Tailwind CSS** + **shadcn/ui**
- **React Hook Form** + **Zod** for validation
- **Server Actions** for data mutations
- **Sonner** for toast notifications

## 🛠️ Prerequisites

- **Node.js** 18.17 or later
- **PostgreSQL** database (Neon, Supabase, or local)
- **npm** or **yarn** or **pnpm**

## 📦 Installation

### 1. Clone the Repository

\`\`\`bash
git clone <your-repo-url>
cd payoneer_link_request
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Set Up Environment Variables

Copy the example environment file:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edit `.env.local` and configure the following:

\`\`\`env
# Database (PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/payoneer_db"

# Auth.js Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
\`\`\`

**Generate a secure NextAuth secret:**
\`\`\`bash
openssl rand -base64 32
\`\`\`

### 4. Set Up the Database

#### Option A: Local PostgreSQL

1. Create a database:
\`\`\`bash
createdb payoneer_db
\`\`\`

2. Update `DATABASE_URL` in `.env.local`

#### Option B: Neon (Recommended for Production)

1. Create a free account at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string to `DATABASE_URL`

#### Option C: Supabase

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string (use "Connection Pooling" for production)

### 5. Run Database Migrations

\`\`\`bash
npx prisma migrate dev --name init
\`\`\`

### 6. Seed the Database

\`\`\`bash
npm run db:seed
\`\`\`

This creates:
- **Admin user**: admin@payoneer-app.com / Admin@123
- **Co-worker user**: coworker@payoneer-app.com / Coworker@123
- Sample payment requests and transactions

### 7. Start the Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚢 Deployment to Vercel

### 1. Push to GitHub

\`\`\`bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
\`\`\`

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure environment variables:
   - `DATABASE_URL` (from Neon/Supabase)
   - `NEXTAUTH_URL` (your production URL, e.g., `https://your-app.vercel.app`)
   - `NEXTAUTH_SECRET` (generate a new one for production)

5. Click "Deploy"

### 3. Run Database Migrations in Production

After deployment, run migrations from your local terminal:

\`\`\`bash
# Set production DATABASE_URL temporarily
export DATABASE_URL="your-production-database-url"

# Run migrations
npx prisma migrate deploy

# Seed the database (first time only)
npm run db:seed
\`\`\`

## 📚 Project Structure

\`\`\`
payoneer_link_request/
├── prisma/
│   ├── schema.prisma       # Database schema
│   ├── migrations/         # Migration history
│   └── seed.ts            # Database seeding script
├── src/
│   ├── actions/           # Server actions
│   │   ├── auth.ts
│   │   ├── payment-requests.ts
│   │   └── wallet.ts
│   ├── app/               # Next.js App Router
│   │   ├── (auth)/        # Auth pages
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/   # Protected dashboard
│   │   │   ├── dashboard/
│   │   │   ├── requests/
│   │   │   ├── wallet/
│   │   │   └── profile/
│   │   ├── api/auth/[...nextauth]/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/        # React components
│   │   ├── ui/           # shadcn/ui components
│   │   ├── layout/       # Layout components
│   │   ├── forms/        # Form components
│   │   ├── tables/       # Table components
│   │   └── dashboard/    # Dashboard-specific
│   ├── lib/              # Utilities
│   │   ├── auth.ts       # Auth.js config
│   │   ├── db.ts         # Prisma client
│   │   ├── validations.ts # Zod schemas
│   │   └── utils.ts      # Helper functions
│   └── middleware.ts     # Route protection
├── .env.example          # Environment template
├── package.json
└── README.md
\`\`\`

## 🔐 Default Credentials

**After seeding, you can log in with:**

- **Admin (Owner)**
  - Email: `admin@payoneer-app.com`
  - Password: `Admin@123`

- **Co-worker**
  - Email: `coworker@payoneer-app.com`
  - Password: `Coworker@123`

⚠️ **Important**: Change these credentials in production!

## 🎯 Key Features Explained

### Payment Request Flow

1. **Co-worker** creates a payment request with:
   - Client name
   - Description
   - Currency (USD/GBP/EUR)
   - Optional amount

2. **Owner** reviews the request and:
   - Generates a Payoneer payment link manually
   - Pastes the link into the system
   - Status updates to "Link Generated"

3. **Co-worker** receives payment and:
   - Marks the request as "Completed"
   - If amount was specified, a wallet transaction is created automatically

4. **Owner** can view:
   - Wallet balance by currency
   - Transaction history
   - Analytics and completion rates

### Security Features

- ✅ **Server-side validation** with Zod
- ✅ **Password hashing** with bcryptjs
- ✅ **Protected routes** with middleware
- ✅ **Role-based access control**
- ✅ **SQL injection prevention** (Prisma ORM)
- ✅ **CSRF protection** (Next.js built-in)
- ✅ **Type-safe API** with TypeScript

## 🧪 Development Commands

\`\`\`bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run database migrations
npm run db:migrate

# Push schema changes (development)
npm run db:push

# Seed database
npm run db:seed

# Generate Prisma client
npx prisma generate

# Open Prisma Studio (database GUI)
npx prisma studio
\`\`\`

## 🐛 Troubleshooting

### Database Connection Issues

**Error**: "Can't reach database server"
- Verify `DATABASE_URL` is correct
- Check if PostgreSQL is running (local)
- Check network/firewall settings (cloud)

### Auth Issues

**Error**: "Invalid session"
- Clear browser cookies
- Verify `NEXTAUTH_SECRET is set`
- Check `NEXTAUTH_URL` matches your domain

### Build Errors

**Error**: "Module not found"
\`\`\`bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
\`\`\`

## 📄 License

This project is for educational/commercial use.

## 🤝 Support

For issues or questions, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ using Next.js 14, TypeScript, and Prisma**
