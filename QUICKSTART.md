# 🚀 Quick Start Guide - Payoneer Link Manager

## First Time Setup (5 Minutes)

### 1. Install Dependencies
```bash
cd e:\A IIIT DWD\GPT_codes\payoneer_link_request
npm install
```

### 2. Create Environment File
```bash
# Copy the example file
copy .env.example .env.local
```

### 3. Edit `.env.local`

For **local development** (easiest):
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/payoneer_db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
```

For **Neon cloud database** (recommended for production):
1. Go to https://neon.tech and sign up (free)
2. Create a new project
3. Copy the connection string
```env
DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
```

**Generate a secret:**
```bash
# On Windows PowerShell:
[Convert]::ToBase64String((1..32|%{Get-Random -Maximum 256}))

# Or online: https://generate-secret.vercel.app/32
```

### 4. Set Up Database
```bash
# Run migrations
npx prisma migrate dev --name init

# Seed with demo data
npm run db:seed
```

### 5. Start the App
```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## 🎯 Demo Login Credentials

### Owner (Admin)
- **Email**: `admin@payoneer-app.com`
- **Password**: `Admin@123`
- **Can do**: View all requests, add payment links, access wallet

### Co-worker (Requester)
- **Email**: `coworker@payoneer-app.com`
- **Password**: `Coworker@123`
- **Can do**: Create requests, mark as completed

---

## 📝 Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm start               # Start production server

# Database
npx prisma studio       # Open database GUI
npx prisma migrate dev  # Create new migration
npm run db:seed         # Seed database

# Deployment
git init                # Initialize git
git add .               # Stage all files
git commit -m "Initial" # Commit
```

---

## 🐛 Troubleshooting

### "Can't reach database server"
- **Local**: Make sure PostgreSQL is running
- **Neon**: Check internet connection and DATABASE_URL

### "Module not found"
```bash
rm -rf node_modules .next
npm install
```

### "Invalid session"
- Clear browser cookies
- Check NEXTAUTH_SECRET is set
- Restart dev server

### Prisma errors
```bash
npx prisma generate     # Regenerate Prisma client
npx prisma db push      # Sync schema (dev only)
```

---

## 🎨 What to Try

1. **Login as Admin**
   - View all payment requests
   - Add a payment link to a pending request
   - Check the wallet dashboard

2. **Login as Co-worker**
   - Create a new payment request
   - Mark a "Link Generated" request as completed
   - See how you can only view your own requests

3. **Create Your Own Account**
   - Go to /register
   - Choose Owner or Co-worker role
   - Login with your new account

---

## 🚀 Deploy to Production

### Using Vercel (Recommended)

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

2. **Deploy on Vercel**
   - Go to https://vercel.com
   - Click "Add New Project"
   - Import your GitHub repository
   - Add environment variables:
     - `DATABASE_URL` (from Neon)
     - `NEXTAUTH_URL` (your Vercel URL)
     - `NEXTAUTH_SECRET` (new one for production)
   - Click Deploy

3. **Run Production Migrations**
```bash
# Use your production DATABASE_URL
npx prisma migrate deploy
npm run db:seed
```

---

## 📚 Next Steps

- Read the full [README.md](file:///e:/A%20IIIT%20DWD/GPT_codes/payoneer_link_request/README.md)
- Check the [walkthrough.md](file:///C:/Users/ABHI/.gemini/antigravity/brain/1c5c2248-aa6a-41b1-827c-dbd0648b264e/walkthrough.md)
- Customize the branding and colors
- Add more features as needed

**You're all set! 🎉**
