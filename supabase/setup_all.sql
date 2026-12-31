-- =========================================================================
-- Migration 001: Initial Schema for 2027 Savings Challenge
-- Tables: profiles, savings_records, savings_activity
-- Trigger: auto-create profile row on auth.users signup
-- =========================================================================

-- Enable pgcrypto if not already present (for gen_random_uuid)
create extension if not exists pgcrypto;

-- 1. Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '' check (char_length(trim(name)) between 0 and 120),
  email text not null,
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'User profile linked 1:1 with auth.users.';

-- Auto-create profile when a new user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'Saver'), '@', 1)
  );

  insert into public.profiles (id, name, email, created_at)
  values (new.id, left(v_name, 120), coalesce(new.email, ''), now())
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Keep profiles.email in sync if a user changes their email in auth.users
create or replace function public.handle_user_email_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles
       set email = coalesce(new.email, '')
     where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row
  execute function public.handle_user_email_updated();

-- 2. Savings records table (one row per user per challenge number 1..365)
create table if not exists public.savings_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  number integer not null check (number between 1 and 365),
  amount integer not null check (amount = number),
  is_completed boolean not null default false,
  completed_at timestamptz,
  constraint savings_records_user_number_unique unique (user_id, number),
  constraint savings_records_completed_timestamp_check check (
    (is_completed = true and completed_at is not null)
    or (is_completed = false and completed_at is null)
  )
);

create index if not exists idx_savings_records_user_completed
  on public.savings_records (user_id, is_completed);

comment on table public.savings_records is 'Per-user state of each number (1 to 365) in the 2027 Savings Challenge.';

-- 3. Append-only savings activity log
create table if not exists public.savings_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  number integer,
  action text not null check (action in ('saved', 'undone', 'reset')),
  total_after integer not null check (total_after between 0 and 66795),
  created_at timestamptz not null default now(),
  constraint savings_activity_number_action_check check (
    (action in ('saved', 'undone') and number between 1 and 365)
    or (action = 'reset' and number is null)
  )
);

create index if not exists idx_savings_activity_user_created
  on public.savings_activity (user_id, created_at desc);

comment on table public.savings_activity is 'Append-only audit trail of save, undo, and reset actions.';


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


-- =========================================================================
-- Migration 003: Atomic PL/pgSQL Functions (save, undo, reset)
-- Each function acquires a per-user transaction advisory lock so rapid
-- double-clicks or two devices can never count a number twice or desync
-- savings_records and savings_activity.
-- =========================================================================

-- 1. Save a pending number (idempotent)
create or replace function public.save_number(p_number integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_now timestamptz := now();
  v_existing_completed boolean;
  v_existing_completed_at timestamptz;
  v_total_after integer;
  v_completed_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_number is null or p_number < 1 or p_number > 365 then
    raise exception 'Number must be between 1 and 365' using errcode = '22023';
  end if;

  -- Serialize concurrent mutations for this user within the transaction
  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 2027));

  select is_completed, completed_at
    into v_existing_completed, v_existing_completed_at
    from public.savings_records
   where user_id = v_user_id
     and number = p_number
   for update;

  if coalesce(v_existing_completed, false) = true then
    select coalesce(sum(amount), 0)::integer, count(*)::integer
      into v_total_after, v_completed_count
      from public.savings_records
     where user_id = v_user_id
       and is_completed = true;

    return jsonb_build_object(
      'status', 'already_saved',
      'number', p_number,
      'total_after', v_total_after,
      'completed_count', v_completed_count,
      'completed_at', v_existing_completed_at
    );
  end if;

  insert into public.savings_records (user_id, number, amount, is_completed, completed_at)
  values (v_user_id, p_number, p_number, true, v_now)
  on conflict (user_id, number) do update
    set is_completed = true,
        amount = excluded.number,
        completed_at = v_now;

  select coalesce(sum(amount), 0)::integer, count(*)::integer
    into v_total_after, v_completed_count
    from public.savings_records
   where user_id = v_user_id
     and is_completed = true;

  insert into public.savings_activity (user_id, number, action, total_after, created_at)
  values (v_user_id, p_number, 'saved', v_total_after, v_now);

  return jsonb_build_object(
    'status', 'saved',
    'number', p_number,
    'total_after', v_total_after,
    'completed_count', v_completed_count,
    'completed_at', v_now
  );
end;
$$;

-- 2. Undo a completed number (idempotent)
create or replace function public.undo_number(p_number integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_now timestamptz := now();
  v_existing_completed boolean;
  v_total_after integer;
  v_completed_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_number is null or p_number < 1 or p_number > 365 then
    raise exception 'Number must be between 1 and 365' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 2027));

  select is_completed
    into v_existing_completed
    from public.savings_records
   where user_id = v_user_id
     and number = p_number
   for update;

  if coalesce(v_existing_completed, false) = false then
    select coalesce(sum(amount), 0)::integer, count(*)::integer
      into v_total_after, v_completed_count
      from public.savings_records
     where user_id = v_user_id
       and is_completed = true;

    return jsonb_build_object(
      'status', 'already_pending',
      'number', p_number,
      'total_after', v_total_after,
      'completed_count', v_completed_count,
      'completed_at', null
    );
  end if;

  update public.savings_records
     set is_completed = false,
         completed_at = null
   where user_id = v_user_id
     and number = p_number;

  select coalesce(sum(amount), 0)::integer, count(*)::integer
    into v_total_after, v_completed_count
    from public.savings_records
   where user_id = v_user_id
     and is_completed = true;

  insert into public.savings_activity (user_id, number, action, total_after, created_at)
  values (v_user_id, p_number, 'undone', v_total_after, v_now);

  return jsonb_build_object(
    'status', 'undone',
    'number', p_number,
    'total_after', v_total_after,
    'completed_count', v_completed_count,
    'completed_at', null
  );
end;
$$;

-- 3. Reset all progress (requires explicit confirmation word 'RESET')
create or replace function public.reset_progress(p_confirmation text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_now timestamptz := now();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_confirmation is distinct from 'RESET' then
    raise exception 'Type RESET exactly to confirm progress reset' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 2027));

  update public.savings_records
     set is_completed = false,
         completed_at = null
   where user_id = v_user_id
     and is_completed = true;

  insert into public.savings_activity (user_id, number, action, total_after, created_at)
  values (v_user_id, null, 'reset', 0, v_now);

  return jsonb_build_object(
    'status', 'reset',
    'number', null,
    'total_after', 0,
    'completed_count', 0,
    'completed_at', null
  );
end;
$$;

-- Restrict RPC execution strictly to signed-in users
revoke execute on function public.save_number(integer) from public, anon;
revoke execute on function public.undo_number(integer) from public, anon;
revoke execute on function public.reset_progress(text) from public, anon;

grant execute on function public.save_number(integer) to authenticated;
grant execute on function public.undo_number(integer) to authenticated;
grant execute on function public.reset_progress(text) to authenticated;
