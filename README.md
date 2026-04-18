# BookEase — Service Booking Platform

A full-stack web application for booking services like salon, cleaning, repair, and more.  
Built with React + Tailwind (frontend), Node/Express + Prisma (backend), PostgreSQL, Redis, and Razorpay.

---

## Tech Stack

| Layer      | Tech                                      |
|------------|-------------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, React Router v6 |
| State      | Zustand (auth), React Query (server state) |
| Backend    | Node.js, Express, Prisma ORM              |
| Database   | PostgreSQL                                |
| Cache/Lock | Redis (slot locking)                      |
| Payments   | Razorpay                                  |
| Storage    | Cloudinary (images)                       |
| Email      | Nodemailer                                |
| Auth       | JWT + Google OAuth                        |
| Deploy     | Vercel (frontend) + Railway (backend)     |

---

## Project Structure

```
bookease/
├── frontend/          # React app
│   └── src/
│       ├── pages/
│       │   ├── auth/          # Login, Register, AuthCallback
│       │   ├── customer/      # Home, Services, ServiceDetail, Checkout, MyBookings, Profile
│       │   ├── provider/      # Dashboard, MyServices, SlotManager, Bookings, Earnings
│       │   └── admin/         # Dashboard, Users, Providers, Bookings, Categories
│       ├── components/
│       │   ├── layout/        # CustomerLayout, ProviderLayout, AdminLayout
│       │   └── shared/        # ServiceCard, StatusBadge, Skeletons
│       ├── store/             # Zustand auth store
│       └── services/          # Axios API instance
└── backend/           # Node/Express API
    └── src/
        ├── routes/            # All API routes
        ├── controllers/       # Business logic
        ├── middleware/        # Auth, error handler
        ├── utils/             # Prisma, Redis, JWT, Cloudinary
        └── prisma/            # schema.prisma
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL (local or Supabase)
- Redis (local or Upstash)
- Razorpay account (test mode)
- Cloudinary account (free tier)
- Google Cloud Console project (for OAuth)

---

### 1. Clone and install

```bash
# Backend
cd backend
npm install
cp .env.example .env   # fill in your values

# Frontend
cd ../frontend
npm install
cp .env.example .env   # fill in VITE_RAZORPAY_KEY_ID
```

---

### 2. Set up the database

```bash
cd backend

# Copy prisma schema to the right location
cp src/prisma/schema.prisma prisma/schema.prisma

# Run migrations
npx prisma migrate dev --name init

# Generate client
npx prisma generate
```

---

### 3. Seed admin user

Run this once in Prisma Studio or via a seed script:

```bash
npx prisma studio
# Manually create a user with role = ADMIN
```

Or add a seed script `backend/prisma/seed.js`:

```js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@bookease.com',
      password: await bcrypt.hash('admin1234', 12),
      role: 'ADMIN',
    },
  });
  console.log('Admin created: admin@bookease.com / admin1234');
}

main().catch(console.error).finally(() => prisma.$disconnect());
```

```bash
node prisma/seed.js
```

---

### 4. Start development servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev
# Runs on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm run dev
# Runs on http://localhost:5173
```

---

### 5. First steps in the app

1. Go to `http://localhost:5173`
2. Register as **Admin** (or use seed credentials)
3. Go to `/admin/categories` → click **Seed defaults** to add categories
4. Register a new account as **Provider**
5. Log in as Admin → Providers → Approve the provider
6. Log in as Provider → Add services + Create slots
7. Register as **Customer** → Browse → Book → Pay (use Razorpay test card)

---

### Razorpay Test Card

```
Card number: 4111 1111 1111 1111
Expiry: Any future date
CVV: Any 3 digits
OTP: 1234 (if prompted)
```

---

## Key Engineering Decisions

### Slot locking with Redis
When a user selects a slot, a Redis lock is acquired before the booking transaction runs. This prevents two users from booking the same slot simultaneously. The lock is always released in a `finally` block.

### Payment verification
The frontend sends Razorpay's `payment_id`, `order_id`, and `signature` to the backend. The backend recreates the HMAC-SHA256 signature using the secret key and compares. Booking is only confirmed if the signature matches. Never trust the frontend alone.

### Prisma transactions
Slot availability check and booking creation happen inside a single `prisma.$transaction()`. If anything fails mid-way, the whole operation rolls back — no orphaned bookings.

### Token refresh
The Axios interceptor catches 401 responses, silently refreshes the access token using the refresh token, and retries the original request. The user never gets logged out unexpectedly.

---

## Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Connect your GitHub repo to Vercel, set VITE_RAZORPAY_KEY_ID env var
```

### Backend → Railway
```bash
# Push backend to a GitHub repo
# Connect to Railway, add all .env vars
# Railway auto-detects Node and runs npm start
```

### Database → Supabase
- Create a free PostgreSQL DB on supabase.com
- Copy the connection string to `DATABASE_URL`

### Redis → Upstash
- Create a free Redis DB on upstash.com
- Copy the `REDIS_URL`

---

## Resume Talking Points

- **"Implemented atomic slot booking using Redis distributed locks and Prisma transactions to prevent double booking under concurrent requests"**
- **"Built Razorpay payment integration with HMAC-SHA256 webhook signature verification — booking state only updates server-side after cryptographic verification"**
- **"Designed a role-based access control system with JWT access/refresh token rotation and Google OAuth2"**
- **"Used React Query for server state management with automatic cache invalidation and background refetching"**
