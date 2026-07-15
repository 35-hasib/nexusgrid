# NexusGrid

Community time-banking and resource-sharing platform. Offer your skills, earn time credits, and spend them on services from your community.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| Backend | Node.js, Express 5, Prisma 6, PostgreSQL |
| Auth | JWT (jsonwebtoken), bcryptjs |

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Setup

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/nexusgrid.git
cd nexusgrid

# Install dependencies
npm install

# Set up environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Edit backend/.env with your PostgreSQL DATABASE_URL

# Push schema + seed database
cd backend
npx prisma generate
npx prisma db push
npm run seed

# Start development servers
cd ..
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

### Demo Accounts

| Email | Password |
|-------|----------|
| alice@example.com | password123 |
| bob@example.com | password123 |
| carol@example.com | password123 |

## Project Structure

```
nexusgrid/
├── backend/
│   ├── server.js                    # Entry point
│   ├── src/
│   │   ├── app.js                   # Express app
│   │   ├── config/                  # env, prisma singleton
│   │   ├── middleware/              # authenticate, errorHandler, validate
│   │   ├── modules/                # Feature modules
│   │   │   ├── auth/               # Register, login, JWT
│   │   │   ├── users/              # User profiles
│   │   │   ├── services/           # Service CRUD
│   │   │   ├── requests/           # Service requests (accept/reject/complete)
│   │   │   ├── transactions/       # Time credit history
│   │   │   └── reviews/            # User reviews
│   │   ├── routes/                 # Central router
│   │   └── utils/                  # ApiError, jwt, password, pagination
│   └── prisma/
│       ├── schema.prisma           # Database schema
│       └── seed.js                 # Seed data
├── frontend/
│   ├── src/
│   │   ├── app/                    # Next.js App Router
│   │   │   ├── (auth)/             # Login, Register
│   │   │   └── (dashboard)/        # Dashboard, Services, Transactions, Profile
│   │   ├── components/
│   │   │   ├── ui/                 # Button, Card, Modal, Table, Badge, etc.
│   │   │   └── layout/            # Sidebar, Topbar
│   │   └── lib/                    # api, auth, types, format, hooks
│   └── next.config.ts
└── render.yaml                     # Render Blueprint
```

## Features

- **Time Banking** — Every hour of service equals 1 time credit
- **Service Listings** — Browse, search, and filter by category
- **Service Requests** — Request, accept, reject, and complete services
- **Credit Transfers** — Automatic time credit deduction and allocation
- **Reviews** — Rate and review after completed services
- **User Profiles** — Editable profile with service listings and reviews

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for full instructions.

- **Backend:** Render (Web Service + managed PostgreSQL)
- **Frontend:** Vercel

### One-Click Deploy

1. Push to GitHub
2. Render → New → Blueprint → select repo → Apply
3. Vercel → Add New → Project → select repo → set env vars → Deploy
