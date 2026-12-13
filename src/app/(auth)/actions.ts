'use server';
import { redirect } from 'next/navigation';
import { getDb } from '@/lib/server/db';
import { checkSignup, createUser, logIn, safeNext, type FormErrors } from '@/lib/server/accounts';
import { startDemo, startSession, stopSession } from '@/lib/server/session';

export type AuthState = { err: FormErrors; name?: string; email?: string };
const text = (f: FormData, k: string) => { const v = f.get(k); return typeof v === 'string' ? v : ''; };

const NO_DB = 'Accounts aren’t available right now. You can still view the demo.';
/** The database, or null if it isn't connected or doesn't answer. The reason goes to the server log. */
const tryDb = () => getDb().catch(e => { console.error(e); return null; });

export async function demoAction(form: FormData) {
  await startDemo();
  const next = safeNext(form.get('next'));
  redirect(next === '/' ? '/start' : next); // first-time visitors begin with the plain-language guide
}

export async function signupAction(_: AuthState, form: FormData): Promise<AuthState> {
  const f = { name: text(form, 'name'), email: text(form, 'email'), password: text(form, 'password') };
  const back = { name: f.name, email: f.email };
  const err = checkSignup(f);
  if (Object.keys(err).length) return { err, ...back };
  const db = await tryDb();
  if (!db) return { err: { form: NO_DB }, ...back };
  const user = await createUser(db, f);
  if (!user) return { err: { email: 'This email already has an account. Log in instead.' }, ...back };
  await startSession(user.id);
  const next = safeNext(form.get('next'));
  redirect(next === '/' ? '/start' : next);
}

export async function loginAction(_: AuthState, form: FormData): Promise<AuthState> {
  const email = text(form, 'email'), password = text(form, 'password');
  if (!email.trim() || !password) return { err: { form: 'Enter your email and password.' }, email };
  const db = await tryDb();
  if (!db) return { err: { form: NO_DB }, email };
  const r = await logIn(db, email, password);
  if (r === 'wait') return { err: { form: 'Too many tries. Wait 15 minutes, then try again.' }, email };
  if (r === 'wrong') return { err: { form: 'That email and password don’t match an account.' }, email };
  await startSession(r.id);
  redirect(safeNext(form.get('next')));
}

export async function logoutAction() {
  await stopSession();
  redirect('/login');
}
