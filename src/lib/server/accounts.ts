// Account form checks and messages. Supabase Auth stores the accounts and passwords; see supabase.ts.
import type { User as SupabaseUser } from '@supabase/supabase-js';

export type User = { id: string; email: string; name: string };
export const NO_AUTH = 'Accounts aren’t connected yet. You can still view the demo.';
export type FormErrors = Partial<Record<'name' | 'email' | 'password' | 'form', string>>;

export const validEmail = (s: string) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
export const checkPassword = (p: string) =>
  p.length < 8 ? 'Use at least 8 characters.' : p.length > 72 ? 'Use 72 characters or fewer.' : undefined;

export function checkSignup(f: { name: string; email: string; password: string }): FormErrors {
  const err: FormErrors = {};
  if (!f.name.trim()) err.name = 'Enter your name.';
  else if (f.name.trim().length > 80) err.name = 'Use 80 characters or fewer.';
  if (!validEmail(f.email)) err.email = 'Enter a valid email address.';
  const pw = checkPassword(f.password);
  if (pw) err.password = pw;
  return err;
}

/** A Supabase user as Fade2stage shows it. Google accounts give their name as full_name. */
export function toUser(u: SupabaseUser): User {
  const m = u.user_metadata || {};
  const email = u.email || u.phone || '';
  const name = String(m.name || m.full_name || email.split('@')[0] || 'Your account');
  return { id: u.id, email, name };
}

/** Supabase's error codes, in plain words. Anything unknown gets a general message; the details go to the server log. */
export function authMessage(code: string | undefined): string {
  switch (code) {
    case 'invalid_credentials': return 'That email and password don’t match an account.';
    case 'email_not_confirmed': return 'Confirm your email first: open the link we sent you, then log in.';
    case 'user_already_exists': case 'email_exists': return 'This email already has an account. Log in instead.';
    case 'weak_password': return 'Choose a stronger password: longer, with a mix of letters, numbers and symbols.';
    case 'same_password': return 'Choose a password you haven’t used for this account before.';
    case 'over_request_rate_limit': case 'over_email_send_rate_limit': return 'Too many tries. Wait a few minutes, then try again.';
    case 'signup_disabled': case 'email_provider_disabled': return 'New accounts aren’t open right now. You can still view the demo.';
    case 'provider_disabled': return 'Signing in with Google isn’t turned on yet. Use your email instead.';
    default: return 'Something went wrong. Try again in a moment.';
  }
}

/** Where to go after login: only a path on this site, never another website. */
export function safeNext(next: unknown): string {
  if (typeof next !== 'string' || !next.startsWith('/')) return '/';
  try {
    const u = new URL(next, 'http://site.invalid');
    const path = u.pathname + u.search;
    return u.origin === 'http://site.invalid' && !path.startsWith('//') ? path : '/';
  } catch { return '/'; }
}
