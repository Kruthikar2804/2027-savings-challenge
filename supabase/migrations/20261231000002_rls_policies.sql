-- =========================================================================
-- Migration 002: Row Level Security (RLS) & Privileges
-- Strict per-user isolation; savings_activity is strictly append-only;
-- savings_records and savings_activity mutations flow only through RPCs.
-- =========================================================================

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.savings_records enable row level security;
alter table public.savings_activity enable row level security;

-- Lock down baseline table privileges
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.savings_records from anon, authenticated;
revoke all on table public.savings_activity from anon, authenticated;

-- Authenticated users may read their own rows (filtered by RLS below)
grant select on table public.profiles to authenticated;
-- Only allow editing the `name` column directly on profiles
grant update (name) on table public.profiles to authenticated;

grant select on table public.savings_records to authenticated;
grant select on table public.savings_activity to authenticated;

-- Remove old policies cleanly for idempotent re-runs
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "savings_records_select_own" on public.savings_records;
drop policy if exists "savings_activity_select_own" on public.savings_activity;

-- PROFILES policies
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- SAVINGS_RECORDS policies
-- Direct INSERT / UPDATE / DELETE are intentionally disallowed for clients
-- so that atomic RPC functions always keep records and history in sync.
create policy "savings_records_select_own"
  on public.savings_records
  for select
  to authenticated
  using (auth.uid() = user_id);

-- SAVINGS_ACTIVITY policies
-- Strictly append-only: clients can only SELECT their own history rows.
-- No INSERT, UPDATE, or DELETE policies exist for anon or authenticated.
create policy "savings_activity_select_own"
  on public.savings_activity
  for select
  to authenticated
  using (auth.uid() = user_id);
