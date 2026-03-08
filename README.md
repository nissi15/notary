# Notare — Notary Office Management System

Notare is a comprehensive notary office management system built for Rwanda's legal market. It provides an all-in-one platform for managing clients, cases (dossiers), document templates, billing, and compliance — tailored to Rwandan notarial law and practice.

## Features

- **Role-Based Access Control** — Notary and Clerk roles with row-level security via Supabase RLS
- **Client Management** — Individuals, companies, and foreigners with national ID (16-digit) validation
- **Case Workflow** — Track cases through statuses: New → Documents Pending → Under Review → Ready to Sign → Signed → Archived
- **10 Service Types** — Affidavits, Deeds of Sale, Powers of Attorney, Certified Copies, Articles of Association, Wills, Lease Agreements, Acknowledgment of Debt, Marriage Certificates, and more
- **Document Templates** — Pre-built templates in English, French, and Kinyarwanda with field placeholders and PDF generation
- **Billing & Payments** — Fee tracking with support for Cash, MTN MoMo / Airtel Money, and Bank Transfer; amounts in RWF
- **Reports & Analytics** — Monthly revenue trends, case summaries by service type, CSV export
- **Audit Log** — Full action history for compliance and accountability
- **Rwanda-Specific** — Province/district dropdowns (all 5 provinces, 30 districts), RWF currency formatting, local phone formats

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui (Radix UI), Framer Motion |
| State | Zustand, React Query |
| Routing | React Router DOM v7 |
| Forms | React Hook Form, Zod |
| Backend | Supabase (PostgreSQL, Auth, Storage, RLS) |
| Charts | Recharts |
| i18n | i18next |

## Prerequisites

- **Node.js** v18 or higher
- **npm** (comes with Node.js) or **yarn**
- A **Supabase** account — [sign up free at supabase.com](https://supabase.com)
- (Optional) **Supabase CLI** for local development and running migrations

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/nissi15/notary.git
cd notary
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Once your project is ready, find your **Project URL** and **anon (public) key** under **Settings → API**.

### 4. Configure environment variables

Copy the example env file and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...your-anon-key
VITE_APP_NAME=Notare
VITE_APP_VERSION=1.0.0
```

### 5. Set up the database

Run the SQL migrations in your Supabase project. You have two options:

**Option A: Using the Supabase Dashboard (easiest)**

1. Open your Supabase project dashboard
2. Go to **SQL Editor**
3. Copy and run the contents of `supabase/migrations/init.sql` — this creates all tables, enums, RLS policies, and triggers
4. Then copy and run `supabase/migrations/20260301173803_security_hardening.sql` — this adds additional security policies and constraints

**Option B: Using the Supabase CLI**

```bash
# Install the Supabase CLI if you haven't already
npm install -g supabase

# Link to your remote project
supabase link --project-ref your-project-id

# Push the migrations
supabase db push
```

### 6. Create your first user

1. In your Supabase dashboard, go to **Authentication → Users**
2. Click **Add User** and create a user with email and password
3. After signing in to Notare, the app will prompt you to set up your notary office profile

### 7. Start the development server

```bash
npm run dev
```

The app will be running at **http://localhost:5173**.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Type-check with TypeScript and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint to check for code issues |

## Production Build

```bash
npm run build
```

The output will be in the `dist/` directory. You can deploy it to any static hosting provider:

- **Vercel**: `npx vercel --prod`
- **Netlify**: Drag and drop the `dist/` folder, or connect your repo
- **Supabase Hosting**: Upload to a Supabase storage bucket and serve via CDN
- **Any static host**: Upload the contents of `dist/`

Make sure your hosting provider has the environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) configured in the build environment.

## Project Structure

```
notary/
├── public/                  # Static assets
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── cases/           # Case-related components (status badges, etc.)
│   │   ├── layout/          # App shell, sidebar, navigation
│   │   └── ui/              # shadcn/ui primitives
│   ├── hooks/               # Custom React hooks (audit log, etc.)
│   ├── lib/                 # Utilities (supabase client, formatters)
│   ├── pages/               # Route pages
│   │   ├── auth/            # Login, signup
│   │   ├── billing/         # Billing overview & payment tracking
│   │   ├── cases/           # Case list, detail, new case
│   │   ├── clients/         # Client management
│   │   ├── dashboard/       # Main dashboard
│   │   ├── reports/         # Analytics & reports
│   │   ├── settings/        # Office, profile, security settings
│   │   └── templates/       # Document template management
│   ├── stores/              # Zustand state stores
│   └── types/               # TypeScript type definitions (database schema)
├── supabase/
│   └── migrations/          # SQL migration files
├── .env.example             # Environment variable template
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Database Schema

The app uses 8 core tables:

- **notaries** — Notary office profiles (name, license, address, type)
- **profiles** — User accounts linked to a notary office (notary or clerk role)
- **clients** — Client records (individuals, companies, foreigners)
- **cases** — Notarial cases/dossiers with service type and status workflow
- **documents** — Uploaded and generated documents linked to cases
- **templates** — Document templates with HTML content and field definitions
- **fees** — Billing records with payment tracking (cash, mobile money, bank transfer)
- **audit_log** — Action history for compliance

All tables are protected by Row Level Security (RLS) policies that scope data to the authenticated user's notary office.

## License

This project is private and intended for restricted use.
