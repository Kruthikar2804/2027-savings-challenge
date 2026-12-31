# 2027 Savings Challenge

A cute, modern, mobile-first web app for completing the **365-day reverse rupee savings challenge** (**₹365 down to ₹1**, totaling **₹66,795**), styled in a fresh **pachai green** palette with Light, Dark, and System modes.

## Features

- **Exact 10-column Savings Grid (365 → 1)** generated programmatically on every screen size (fits 360px phones with zero horizontal scrolling).
- **Final rows**: `15..6`, then `5 4 3 2 1` followed by 5 empty placeholder cells.
- **One-tap save/undo with confirmations**: "Have you saved ₹X?" modal, optimistic updates with automatic rollback on error, congratulation toast, and a special **365/365 celebration**.
- **Search & Filter**: Jump straight to any number (1–365) with scroll + highlight, or filter by **All**, **Completed**, and **Pending**.
- **Dashboard visuals**: Indian rupee formatting (`₹66,795`), cute inline SVG piggy bank & filling savings jar, progress bar, counts, and percentage.
- **Secure Supabase Auth**: Register with email verification, login, persistent session across restarts, forgot password, reset password, protected routes, show/hide password.
- **Atomic PostgreSQL RPCs & Strict RLS**: `save_number`, `undo_number`, and `reset_progress` execute atomically with per-user advisory locks so double clicks or two devices never double-count. `savings_activity` is strictly append-only.
- **History, CSV & Profile**: Paginated desktop table / mobile cards in local time zone, UTF-8 CSV export, editable display name, password update, Light/Dark/System theme toggle (zero flash on reload), and `RESET`-confirmed progress reset.

## Tech Stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4 (CSS variables as single source of truth)
- React Router & Lucide React
- Supabase (Auth + PostgreSQL + RLS + PL/pgSQL RPCs)
- Vitest (unit tests)
- Vercel (hosting with SPA rewrite)

---

## Quick Start (Windows)

Double-click **`run.bat`** in the project root! It automatically checks Node.js, installs dependencies if needed, opens `http://localhost:5173`, and starts the Vite dev server.

Or run manually in terminal:

```bash
npm install
cp .env.example .env.local
npm run dev
```

*(On Windows PowerShell with script execution restricted, use `npm.cmd` instead of `npm`.)*

---

## Environment Variables

Create `.env.local` (ignored by Git) using `.env.example`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

> **Security**: Never place your `service_role` key, secret keys, or database password in frontend code, `.env.local`, or Git.

---

## Database Setup (Supabase Migrations)

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query** and run the 3 migration files **in order**:
   1. `supabase/migrations/20261231000001_initial_schema.sql`
   2. `supabase/migrations/20261231000002_rls_policies.sql`
   3. `supabase/migrations/20261231000003_rpc_functions.sql`
3. Open **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:5173` (change to your live Vercel URL after deploying)
   - **Redirect URLs**:
     - `http://localhost:5173/**`
     - `http://127.0.0.1:5173/**`
     - `https://YOUR_VERCEL_DOMAIN.vercel.app/**`

---

## Testing

### Unit Tests (Vitest)

```bash
npm test
```

Verifies 365 unique numbers, descending order, final two rows (`15..6`, `5..1` + 5 empty), total `66,795`, `365 + 364 + 363 = 1,092`, Indian currency formatting, and CSV export.

### Two-Account RLS & Security Verification

After creating two test accounts in your Supabase project, run:

```powershell
$env:VITE_SUPABASE_URL="https://YOUR_REF.supabase.co"
$env:VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_PUBLISHABLE_KEY"
$env:TEST_A_EMAIL="usera@example.com"
$env:TEST_A_PASSWORD="password-a"
$env:TEST_B_EMAIL="userb@example.com"
$env:TEST_B_PASSWORD="password-b"
node scripts/verify-rls.mjs
```

### Build Check

```bash
npm run build
```

---

## Deploying to Vercel

1. Initialize Git (if not already done), commit, and push to a GitHub repository. Make sure `.env.local` is **not** committed (`git status` check).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Framework preset: **Vite** (Build command: `npm run build`, Output directory: `dist`).
4. Add Environment Variables in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Click **Deploy**. The included `vercel.json` rewrites all routes to `/index.html` so refreshing `/history` or `/profile` never returns a 404.
6. Update Supabase **Authentication → URL Configuration**:
   - **Site URL**: `https://YOUR_APP.vercel.app`
   - **Redirect URLs**: add `https://YOUR_APP.vercel.app/**`

---

## Custom SMTP (Recommended for Production Emails)

Supabase's built-in email sender is strictly rate-limited and meant only for testing. To make sure verification and password-reset emails reliably reach all users:

1. Create an account with an SMTP provider such as **Resend** or **Brevo** and verify your sending domain.
2. In Supabase, open **Project Settings → Authentication → SMTP Settings**.
3. Enable **Custom SMTP** and enter your host, port (`587` or `465`), username, password, sender email, and sender name (`2027 Savings Challenge`).
4. Save and test by registering a new account and triggering **Forgot password**.

---

## Troubleshooting

- **"Supabase keys not configured yet" banner**: Ensure `.env.local` exists in the project root with exact variable names `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, then restart the dev server.
- **Verification / reset link redirects to localhost or errors**: Check Supabase **Authentication → URL Configuration** and make sure your live URL with `/**` is listed under Redirect URLs.
- **404 on refreshing `/history` or `/profile`**: Confirm `vercel.json` is committed in the repo root and deployed.
- **Emails not arriving**: Check spam folder, verify you haven't hit Supabase's built-in rate limit, or configure Custom SMTP above.
- **PowerShell blocks `npm`**: Use `npm.cmd` or double-click `run.bat`.
