'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NO_AUTH, authMessage, checkSignup, safeNext, type FormErrors } from '@/lib/server/accounts';
import { endDemo, forgetFilmState, startDemo, stopSession } from '@/lib/server/session';
import { siteUrl, supabase } from '@/lib/server/supabase';
import { STATE_COOKIE, STATE_COOKIE_OPTIONS, toStateCode } from '@/lib/states';

export type AuthState = { err: FormErrors; name?: string; email?: string; confirm?: boolean };
const text = (f: FormData, k: string) => { const v = f.get(k); return typeof v === 'string' ? v : ''; };

/** Where a new account starts: the plain-language guide, unless they were on their way somewhere. */
const landing = (form: FormData) => { const n = safeNext(form.get('next')); return n === '/' ? '/start' : n; };
const callback = async (next: string) => `${await siteUrl()}/auth/callback?next=${encodeURIComponent(next)}`;
const explain = (where: string, e: { code?: string; message: string }) => {
  if (!e.code || authMessage(e.code) === authMessage(undefined)) console.error(`${where}:`, e.code, e.message);
  return authMessage(e.code);
};

export async function demoAction(form: FormData) {
  await startDemo();
  redirect(landing(form));
}

export async function signupAction(_: AuthState, form: FormData): Promise<AuthState> {
  const f = { name: text(form, 'name').trim(), email: text(form, 'email').trim(), password: text(form, 'password') };
  const back = { name: f.name, email: f.email };
  const err = checkSignup(f);
  if (Object.keys(err).length) return { err, ...back };
  const sb = await supabase();
  if (!sb) return { err: { form: NO_AUTH }, ...back };
  const next = landing(form), state = toStateCode(form.get('state'));
  // Someone who came from the incentives map already picked their state. It's kept on the account, so they aren't asked again.
  const { data, error } = await sb.auth.signUp({ email: f.email, password: f.password, options: { data: { name: f.name, ...(state && { film_state: state }) }, emailRedirectTo: await callback(next) } });
  if (error) return { err: error.code === 'weak_password' ? { password: explain('Sign up', error) } : { form: explain('Sign up', error) }, ...back };
  // With "Confirm email" on in Supabase, there's no session until they open the email. The answer is the same
  // whether or not the email already had an account, so the form doesn't reveal who has signed up.
  if (!data.session) return { err: {}, confirm: true, ...back };
  await endDemo();
  await forgetFilmState();
  redirect(next);
}

export async function loginAction(_: AuthState, form: FormData): Promise<AuthState> {
  const email = text(form, 'email').trim(), password = text(form, 'password');
  if (!email || !password) return { err: { form: 'Enter your email and password.' }, email };
  const sb = await supabase();
  if (!sb) return { err: { form: NO_AUTH }, email };
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { err: { form: explain('Log in', error) }, email };
  await endDemo();
  await forgetFilmState();
  const next = safeNext(form.get('next'));
  redirect(next === '/' ? '/overview' : next);
}

/** "Continue with Google": Supabase sends them to Google, then back to /auth/callback. */
export async function googleAction(form: FormData) {
  const sb = await supabase();
  if (!sb) redirect('/login?error=setup');
  const { data, error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: await callback(landing(form)) } });
  if (error || !data.url) {
    if (error) explain('Google sign-in', error);
    redirect('/login?error=google');
  }
  const state = toStateCode(form.get('state'));
  if (state) (await cookies()).set(STATE_COOKIE, state, STATE_COOKIE_OPTIONS);
  redirect(data.url);
}

export async function logoutAction() {
  await stopSession();
  redirect('/login');
}
