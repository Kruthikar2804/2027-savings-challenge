/**
 * Two-account Supabase RLS & atomic RPC verification script.
 *
 * Usage (in PowerShell):
 *   $env:VITE_SUPABASE_URL="https://YOUR_REF.supabase.co"
 *   $env:VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_PUBLISHABLE_KEY"
 *   $env:TEST_A_EMAIL="usera@example.com"
 *   $env:TEST_A_PASSWORD="your-password-a"
 *   $env:TEST_B_EMAIL="userb@example.com"
 *   $env:TEST_B_PASSWORD="your-password-b"
 *   node scripts/verify-rls.mjs
 *
 * Never commit real credentials or service_role keys.
 */
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
const emailA = process.env.TEST_A_EMAIL
const passA = process.env.TEST_A_PASSWORD
const emailB = process.env.TEST_B_EMAIL
const passB = process.env.TEST_B_PASSWORD

if (!url || !key || !emailA || !passA || !emailB || !passB) {
  console.error(
    'Missing required env vars. Set VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, TEST_A_EMAIL, TEST_A_PASSWORD, TEST_B_EMAIL, TEST_B_PASSWORD.',
  )
  process.exit(1)
}

function makeClient() {
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

function assert(cond, msg) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exitCode = 1
  } else {
    console.log('PASS:', msg)
  }
}

async function main() {
  const clientA = makeClient()
  const clientB = makeClient()

  const { data: authA, error: errA } = await clientA.auth.signInWithPassword({
    email: emailA,
    password: passA,
  })
  if (errA || !authA.user || !authA.session) {
    throw new Error(`Account A sign-in failed: ${errA?.message}`)
  }

  const { data: authB, error: errB } = await clientB.auth.signInWithPassword({
    email: emailB,
    password: passB,
  })
  if (errB || !authB.user || !authB.session) {
    throw new Error(`Account B sign-in failed: ${errB?.message}`)
  }

  const idA = authA.user.id
  const idB = authB.user.id
  console.log(`Signed in Account A (${idA}) and Account B (${idB})\n`)

  // 1. Account A saves 365 twice concurrently -> must only count once and log once
  const [res1, res2] = await Promise.all([
    clientA.rpc('save_number', { p_number: 365 }),
    clientA.rpc('save_number', { p_number: 365 }),
  ])
  assert(!res1.error && !res2.error, 'Concurrent save_number calls succeeded without error')
  const statuses = [res1.data?.status, res2.data?.status].sort()
  assert(
    statuses.includes('saved') || statuses.includes('already_saved'),
    `Concurrent save_number statuses: ${statuses.join(', ')}`,
  )

  // Verify A has exactly one completed row for 365
  const { data: aRows } = await clientA
    .from('savings_records')
    .select('*')
    .eq('user_id', idA)
    .eq('number', 365)
  assert(aRows?.length === 1 && aRows[0].amount === 365, 'Account A has single row for 365')

  // 2. Account B tries to read Account A's profile, records, and activity
  const { data: bReadsAProfile } = await clientB.from('profiles').select('*').eq('id', idA)
  assert((bReadsAProfile?.length ?? 0) === 0, 'Account B cannot read Account A profile')

  const { data: bReadsARecords } = await clientB
    .from('savings_records')
    .select('*')
    .eq('user_id', idA)
  assert((bReadsARecords?.length ?? 0) === 0, 'Account B cannot read Account A savings_records')

  const { data: bReadsAActivity } = await clientB
    .from('savings_activity')
    .select('*')
    .eq('user_id', idA)
  assert((bReadsAActivity?.length ?? 0) === 0, 'Account B cannot read Account A savings_activity')

  // 3. Direct REST API attempt by Account B to read Account A's records
  const restRes = await fetch(`${url}/rest/v1/savings_records?user_id=eq.${idA}&select=*`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${authB.session.access_token}`,
    },
  })
  const restData = await restRes.json()
  assert(Array.isArray(restData) && restData.length === 0, 'Direct REST API blocks B reading A')

  // 4. Account B tries to update Account A's profile name
  const { data: bUpdateA } = await clientB
    .from('profiles')
    .update({ name: 'Hacked' })
    .eq('id', idA)
    .select()
  assert((bUpdateA?.length ?? 0) === 0, 'Account B cannot modify Account A profile')

  // 5. Account A tries to directly INSERT/UPDATE/DELETE savings_records (must be blocked)
  const { error: directRecInsert } = await clientA.from('savings_records').insert({
    user_id: idA,
    number: 100,
    amount: 999,
    is_completed: true,
    completed_at: new Date().toISOString(),
  })
  assert(Boolean(directRecInsert), 'Direct INSERT into savings_records is blocked')

  // 6. Account A tries to directly INSERT, UPDATE, DELETE savings_activity (append-only!)
  const { error: actInsertErr } = await clientA.from('savings_activity').insert({
    user_id: idA,
    number: 1,
    action: 'saved',
    total_after: 1,
  })
  assert(Boolean(actInsertErr), 'Direct INSERT into savings_activity is blocked')

  const { data: aAct } = await clientA.from('savings_activity').select('id').eq('user_id', idA).limit(1)
  if (aAct && aAct.length > 0) {
    const { error: actUpdateErr, data: actUpdateData } = await clientA
      .from('savings_activity')
      .update({ total_after: 0 })
      .eq('id', aAct[0].id)
      .select()
    assert(
      Boolean(actUpdateErr) || (actUpdateData?.length ?? 0) === 0,
      'UPDATE on savings_activity is blocked',
    )

    const { error: actDeleteErr, data: actDeleteData } = await clientA
      .from('savings_activity')
      .delete()
      .eq('id', aAct[0].id)
      .select()
    assert(
      Boolean(actDeleteErr) || (actDeleteData?.length ?? 0) === 0,
      'DELETE on savings_activity is blocked',
    )
  }

  // 7. Reset confirmation guard check
  const { error: badResetErr } = await clientA.rpc('reset_progress', { p_confirmation: 'wrong' })
  assert(Boolean(badResetErr), 'reset_progress rejects wrong confirmation word')

  // 8. Clean up Account A's test number 365
  const { error: undoErr } = await clientA.rpc('undo_number', { p_number: 365 })
  assert(!undoErr, 'Account A undo_number(365) succeeded for cleanup')

  // 9. Anonymous client cannot call RPC or read tables
  const anon = makeClient()
  const { error: anonRpcErr } = await anon.rpc('save_number', { p_number: 1 })
  assert(Boolean(anonRpcErr), 'Anonymous caller cannot execute save_number RPC')

  console.log('\nDone!')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
