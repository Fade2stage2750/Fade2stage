'use server';
import { createClient } from '@supabase/supabase-js';
import { applicationRow, checkApplication, toApplication, type ApplicationErrors } from '@/lib/referrals';
import { supabaseConfig } from '@/lib/server/supabase';

export type ApplyResult = { ok: true } | { ok: false; err: ApplicationErrors; problem?: string };
const NOT_SAVED = 'We couldn’t save your application. Your answers are still here, so please try again in a few minutes.';

/** Saves a partner application. The table only lets the website add rows, never read them (supabase/referral_applications.sql). */
export async function applyAction(input: unknown): Promise<ApplyResult> {
  const a = toApplication(input);
  const err = checkApplication(a);
  if (Object.keys(err).length) return { ok: false, err };
  const cfg = supabaseConfig();
  if (!cfg) return { ok: false, err: {}, problem: NOT_SAVED };
  // A plain client, without the visitor's login: applying works the same whether or not they have an account.
  const db = createClient(cfg.url, cfg.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await db.from('referral_applications').insert(applicationRow(a));
  if (error) {
    // Only the code: the full message can include what the person typed.
    console.error('Referral application not saved:', error.code);
    return { ok: false, err: {}, problem: NOT_SAVED };
  }
  return { ok: true };
}
