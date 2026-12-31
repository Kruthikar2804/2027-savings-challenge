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
