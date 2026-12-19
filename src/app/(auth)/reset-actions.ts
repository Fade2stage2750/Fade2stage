'use server';
import { redirect } from 'next/navigation';
import { NO_AUTH, authMessage, checkPassword, validEmail } from '@/lib/server/accounts';
import { currentUser, stopSession } from '@/lib/server/session';
import { siteUrl, supabase } from '@/lib/server/supabase';

export type ForgotState = { err?: string; email?: string; sent?: boolean };
export type ResetState = { err?: string; expired?: boolean };
const text = (f: FormData, k: string) => { const v = f.get(k); return typeof v === 'string' ? v : ''; };

/** Supabase emails a link. It opens /auth/callback, which logs them in just long enough to choose a new password. */
export async function forgotAction(_: ForgotState, form: FormData): Promise<ForgotState> {
  const email = text(form, 'email').trim();
  if (!validEmail(email)) return { err: 'Enter a valid email address.', email };
  const sb = await supabase();
  if (!sb) return { err: NO_AUTH, email };
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${await siteUrl()}/auth/callback?next=/reset-password` });
  if (error?.code?.startsWith('over_')) return { err: authMessage(error.code), email };
  if (error) console.error('Password reset:', error.code, error.message);
  // The same answer whether or not the account exists.
  return { sent: true, email };
}

export async function resetAction(_: ResetState, form: FormData): Promise<ResetState> {
  const password = text(form, 'password');
  const err = checkPassword(password);
  if (err) return { err };
  if (password !== text(form, 'confirm')) return { err: 'The two passwords don’t match.' };
  const sb = await supabase();
  if (!sb || !await currentUser()) return { expired: true };
  const { error } = await sb.auth.updateUser({ password });
  if (error) return { err: authMessage(error.code) };
  await stopSession('global'); // logs out every device, including this one
  redirect('/login?reset=done');
}
