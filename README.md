# Madora Gate

**Production-ready portal for African music artists to convert international PayPal earnings into local mobile money payouts.**

## Overview
- **Purpose:** Artists submit PayPal deposits (Spotify, YouTube, Audiomack, Other) with proof; admins approve and credits move into wallets that can later be withdrawn via Airtel Money or Mpamba.
- **Stacks:** Next.js + TailwindCSS frontend, Express/Node.js backend, PostgreSQL persistence, JWT-secured REST API.
- **Key flows:** artist auth → deposits → admin approval → wallet balance → withdrawal requests → admin payout approval; referral commissions (1%) reward referring artists.

## Architecture
- `backend/`: Express server with rate limiting, CORS, bcrypt-hashed passwords, JWT authentication, secure screenshot uploads via Multer, PostgreSQL access via `pg`, transaction logging, referral logic, and admin endpoints for approvals and platform metrics.
- `frontend/`: Tailwind-powered Next.js pages for the homepage, artist dashboard, deposit/withdraw journeys, transaction history, and admin console. Shared `AuthForm` and API helpers centralize token storage and requests.
- `data/`: SQL schema + seed file for the `users`, `deposits`, `withdrawals`, and `transactions` models.

## Getting started
1. **Clone & prerequisites**
   - Ensure Node.js (18+), npm, and PostgreSQL are installed.
   - Create a Postgres database (for example `madora_gate`) and run `psql -d madora_gate -f data/schema.sql` to create the tables.
   - Optionally seed the admin account with `psql -d madora_gate -f data/seed.sql` (requires the `pgcrypto` extension for the `crypt`/`gen_salt` call). The seed file creates `admin@madora.gate` with password `Admin123!` so the admin console is ready instantly.
2. **Backend configuration** (`backend/.env`)
   ```env
   PORT=4000
   DATABASE_URL=postgresql://user:password@localhost:5432/madora_gate
   JWT_SECRET=replace-with-long-secret
   UPLOAD_DIR=../uploads
   FRONTEND_URL=http://localhost:3000
   RATE_LIMIT_WINDOW_MS=60000
   RATE_LIMIT_MAX=100
   ```
   - `FRONTEND_URL` gates CORS; comma-separate multiple origins.
   - `UPLOAD_DIR` defaults to `uploads/` at the repo root and stores deposit screenshots.
   - `DATABASE_URL` should point to Supabase's pooler endpoint so the service can connect even from IPv4-constrained networks (`postgresql://postgres:Madrigal_Beats1@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true`). Use `DIRECT_DATABASE_URL` when running migrations directly (non-pgbouncer).
   - `SUPABASE_SERVICE_ROLE_KEY` holds the service_role secret (e.g., `sb_secret_AO7g...`), which lets the backend run administrative queries if needed.
3. **Frontend configuration** (`frontend/.env.local`)
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000/api
   NEXT_PUBLIC_SUPABASE_URL=https://bvxtpglbsdpgxymtiteh.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_o3YReHB-GfvwxefTFrkBwQ_vhEVs8vb
   ```
4. **Install & run**
   - Backend: `cd backend && npm install && npm run dev`
   - Frontend: `cd frontend && npm install && npm run dev`
   - If npm cannot write to the global cache, set `NPM_CONFIG_CACHE=<path-with-write-permission>` before installing.

## Important workflows
- **Authentication:** `POST /api/auth/register` and `/api/auth/login` use JWT tokens; `/api/auth/me` returns the logged-in profile.
- **Deposits:** Artists `POST /api/deposits` with source platform, USD amount, PayPal transaction ID, and screenshot. Deposits stay `pending` until an admin approves or rejects them (`/api/admin/deposits/:id/{approve,reject}`).
- **Wallet:** Each user tracks `wallet_balance_usd` and `pending_balance_usd`. Approved deposits and referral credits bump `wallet_balance_usd`; withdrawals move funds into `pending_balance_usd` until admin payout approval.
- **Withdrawals & fees:** Withdrawals carry a 10% platform fee. Admins approve payouts via `/api/admin/withdrawals/:id/approve`, which logs the withdrawal transaction and awards a 1% referral commission (if applicable).
- **Public stats:** `GET /api/stats` drives the homepage widget (total paid to artists, total artists, largest payout) for transparency.

## Production notes
- Rate limiting is enforced by `express-rate-limit`; ensure `JWT_SECRET` values are unique per environment.
- Secure file uploads use Multer with MIME validation and a dedicated `uploads/` directory (tracked via `.gitkeep`).
- Transaction logging in the `transactions` table captures deposits, withdrawals, and referral earnings for audit trails.
- Admin endpoints expose metrics (`/api/admin/metrics`), user balances (`/api/admin/users`), and approval controls for deposits/withdrawals.
- Referral commissions automatically boost the referrer’s wallet whenever a referred artist completes a withdrawal.
- Supabase secrets: we now point the backend at `postgresql://postgres:Madrigal_Beats1@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true` for runtime and use the service role key `sb_secret_AO7gLUgKupUP9l9E96vlUg_mRvFLarz`; the frontend can reuse the published key `sb_publishable_o3YReHB-GfvwxefTFrkBwQ_vhEVs8vb` and project URL `https://bvxtpglbsdpgxymtiteh.supabase.co` if you decide to invoke Supabase directly.

## Folder structure
```
backend/       # Express API, middleware, routes, services, and .env example
frontend/      # Next.js + Tailwind UI with pages for each artist/admin experience
data/          # PostgreSQL schema + seed scripts
uploads/       # Screenshot storage (gitignored except .gitkeep)
README.md      # This guide
```

## Next steps & deployment ideas
1. Point the backend at managed Postgres (Render, Heroku, Azure) with SSL-enabled credentials.
2. Deploy the Next.js frontend to Vercel/Netlify and set `NEXT_PUBLIC_API_URL` to the production API base.
3. Back up `transactions`, `deposits`, and `withdrawals` regularly for financial compliance.
4. Introduce background workers for push notifications, status emails, and pending-balance reconciliations when withdrawals are approved.
