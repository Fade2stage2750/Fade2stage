'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { safeNext } from '@/lib/server/accounts';
import { DEMO_COOKIE, requireViewer } from '@/lib/server/session';
import { supabase } from '@/lib/server/supabase';
import { STATE_COOKIE, STATE_COOKIE_OPTIONS, toStateCode } from '@/lib/states';

/** Saves the state they're filming in, then opens the app. */
export async function chooseStateAction(form: FormData) {
  await requireViewer();
  const code = toStateCode(form.get('state'));
  const next = safeNext(form.get('next'));
  if (!code) redirect(`/choose-state?error=pick${next !== '/' ? '&next=' + encodeURIComponent(next) : ''}`);
  const jar = await cookies();
  jar.set(STATE_COOKIE, code, STATE_COOKIE_OPTIONS);
  // Logged-in users keep the choice on their account too, so they aren't asked again on another device.
  if (!jar.has(DEMO_COOKIE)) {
    const sb = await supabase();
    if (sb) { const { error } = await sb.auth.updateUser({ data: { film_state: code } }); if (error) console.error('Saving state failed:', error.message); }
  }
  redirect(next === '/' ? '/start' : next);
}
