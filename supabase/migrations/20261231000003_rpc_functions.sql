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
