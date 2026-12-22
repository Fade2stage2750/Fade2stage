// Who is looking at the page. Logged-in users come from Supabase Auth; demo visitors carry a cookie and have no account.
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { supabase } from './supabase';
import { toUser, type User } from './accounts';
import { STATE_COOKIE } from '../states';

export const DEMO_COOKIE = 'f2s_demo';

/** The logged-in user, or null. getUser() asks Supabase, so a forged or logged-out cookie doesn't count. */
export async function currentUser(): Promise<User | null> {
  const sb = await supabase();
  if (!sb) return null;
  const { data, error } = await sb.auth.getUser();
  return error || !data.user ? null : toUser(data.user);
}

/** A logged-in user or a demo visitor. Only for pages that show sample data. */
export async function requireViewer(): Promise<User & { demo: boolean }> {
  if ((await cookies()).has(DEMO_COOKIE)) return { id: 'demo', name: 'Demo visitor', email: 'Sample data, nothing is saved', demo: true };
  return { ...await requireUser(), demo: false };
}

/** The logged-in user, never a demo visitor. Sends everyone else to the login page. Call this before reading or changing private data. */
export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect('/login');
  return user;
}

const demoCookie = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/' };

/** Opens the demo. Logs out of any account first, so the two never mix. */
export async function startDemo() {
  const sb = await supabase();
  if (sb) await sb.auth.signOut({ scope: 'local' }).catch(() => {});
  const jar = await cookies();
  jar.delete(STATE_COOKIE);
  jar.set(DEMO_COOKIE, '1', demoCookie);
}

/** Forgets the chosen state on this browser, so the next person picks their own. A logged-in user's choice stays on their account. */
export async function forgetFilmState() { (await cookies()).delete(STATE_COOKIE); }

/** Leaves the demo, e.g. once someone logs in for real. */
export async function endDemo() { (await cookies()).delete(DEMO_COOKIE); }

/** Logs out on this device (or every device) and leaves the demo. */
export async function stopSession(scope: 'local' | 'global' = 'local') {
  await endDemo();
  await forgetFilmState();
  const sb = await supabase();
  if (sb) await sb.auth.signOut({ scope }).catch(e => console.error('Log out failed:', e));
}
