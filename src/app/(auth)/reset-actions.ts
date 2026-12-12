'use server';
import { redirect } from 'next/navigation';
import { getDb } from '@/lib/server/db';
import { checkPassword, createReset, resetPassword, validEmail } from '@/lib/server/accounts';
import { emailReady, isTestMode, resetEmail, type Email } from '@/lib/server/email';
import { stopSession } from '@/lib/server/session';

export type ForgotState = { err?: string; email?: string; sent?: boolean; test?: Email | null };
export type ResetState = { err?: string; expired?: boolean };
const text = (f: FormData, k: string) => { const v = f.get(k); return typeof v === 'string' ? v : ''; };

export async function forgotAction(_: ForgotState, form: FormData): Promise<ForgotState> {
  const email = text(form, 'email');
  if (!validEmail(email)) return { err: 'Enter a valid email address.', email };
  if (!emailReady()) return { err: 'Password reset emails aren’t set up yet. Contact the Fade2stage team for help.', email };
  const r = await createReset(await getDb(), email);
  const mail = r && resetEmail(r.user.email, r.user.name, r.token);
  // When an email service is added, send `mail` with after() from next/server, so a slow send doesn't reveal which emails have accounts.
  // The answer is the same whether or not the account exists. Only test mode shows more.
  return { sent: true, email: email.trim(), ...(isTestMode() ? { test: mail } : {}) };
}

export async function resetAction(_: ResetState, form: FormData): Promise<ResetState> {
  const password = text(form, 'password');
  const err = checkPassword(password);
  if (err) return { err };
  if (password !== text(form, 'confirm')) return { err: 'The two passwords don’t match.' };
  if (!await resetPassword(await getDb(), text(form, 'token'), password)) return { expired: true };
  await stopSession();
  redirect('/login?reset=done');
}
