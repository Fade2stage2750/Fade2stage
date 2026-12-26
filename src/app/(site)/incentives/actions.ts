'use server';
import { createClient } from '@supabase/supabase-js';
import { checkWaitlist } from '@/lib/incentives';
import { supabaseConfig } from '@/lib/server/supabase';

export type WaitlistResult = { ok: true } | { ok: false; problem: string };
const NOT_SAVED = 'We couldn’t add you to the waitlist. Please try again in a few minutes.';

/** Saves an email for a state. The table only lets the website add rows, never read them (supabase/state_waitlist.sql). */
export async function joinWaitlistAction(code: unknown, email: unknown): Promise<WaitlistResult> {
  if (typeof code !== 'string' || typeof email !== 'string') return { ok: false, problem: NOT_SAVED };
  const problem = checkWaitlist(code, email);
  if (problem) return { ok: false, problem };
  const cfg = supabaseConfig();
  if (!cfg) return { ok: false, problem: NOT_SAVED };
  const db = createClient(cfg.url, cfg.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await db.from('state_waitlist').insert({ state_code: code, email: email.trim() });
  if (error) { console.error('Waitlist entry not saved:', error.code); return { ok: false, problem: NOT_SAVED }; }
  return { ok: true };
}
