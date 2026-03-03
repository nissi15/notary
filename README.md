# Notare App

Notare App is a comprehensive Notary Office Management System built to streamline the daily operations of modern notary offices in Rwanda and beyond. It provides an all-in-one platform for managing clients, cases (dossiers), document templates, and billing.

## Features

- **Role-Based Access Control:** Differentiate between Notaries and Clerks with proper permissions.
- **Client Management:** Maintain a secure database of clients (individuals, companies, foreigners) with trackable histories.
- **Case & Service Management:** Process various notary services (affidavits, deeds of sale, powers of attorney, etc.) with customizable workflows and statuses (from new to archived).
- **Document Management & Templates:** Utilize pre-built templates in multiple languages (English, French, Kinyarwanda). Upload, generate, and manage finalized documents securely.
- **Billing & Invoicing:** Track fees, premiums, payments, and generated invoices.
- **Audit Logs:** Monitor actions within the office for compliance and security purposes.

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript
- **Styling:** Tailwind CSS, shadcn/ui (Radix UI)
- **State Management:** Zustand, React Query
- **Routing:** React Router DOM
- **Forms & Validation:** React Hook Form, Zod
- **Backend & Database:** Supabase (PostgreSQL, Auth, Storage)
- **Internationalization:** i18next

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- Supabase account (for database and authentication)

### Installation

1. Clone the repository and navigate into the project directory:
   ```bash
   cd notare-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env` and fill in your Supabase connection details:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5173`.

### Database Setup

The project uses Supabase as its backend. You can apply the initial schema and roles by running the SQL files located in `supabase/migrations/` against your Supabase project's SQL editor or via the Supabase CLI.

- `init.sql`: Main database tables and relationships (profiles, notaries, clients, cases, documents, templates, fees).
- `20260301173803_security_hardening.sql`: Security patches and RLS policies.

## Scripts

- `npm run dev`: Starts the development server.
- `npm run build`: Compiles TypeScript and builds the application for production.
- `npm run lint`: Analyzes the code for errors and style issues using ESLint.
- `npm run preview`: Previews the production build locally.

## License

This project is private and intended for restricted use.
