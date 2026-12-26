'use client';
// The sign up and log in form. The server does the checking; this shows the result.
import Link from 'next/link';
import { useActionState, useState } from 'react';
import type { FilmState } from '@/lib/states';
import { demoAction, googleAction, loginAction, signupAction, type AuthState } from '@/app/(auth)/actions';

/** Google's "G" mark, as Google's sign-in button guidelines ask. */
const GoogleMark = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export default function AuthForm({ mode, next, notice, error, ready, state }: { mode: 'login' | 'signup'; next: string; state?: FilmState; notice?: string; error?: string; ready: boolean }) {
  const signup = mode === 'signup';
  const [st, action, busy] = useActionState<AuthState, FormData>(signup ? signupAction : loginAction, { err: {} });
  const [show, setShow] = useState(false);
  const other = (signup ? '/login' : '/signup') + (next === '/' ? '' : '?next=' + encodeURIComponent(next));
  const bad = (k: 'name' | 'email' | 'password') => st.err[k] ? { 'aria-invalid': true, 'aria-describedby': k + '-err' } : {};
  const msg = (k: 'name' | 'email' | 'password') => st.err[k] && <div className="err" id={k + '-err'} role="alert">{st.err[k]}</div>;

  if (st.confirm) return (
    <div className="panel auth-form" role="status">
      <h1>Check your email</h1>
      <p className="sub">We sent a link to {st.email}. Open it to confirm your email and finish creating your account.</p>
      <p className="sub">No email after a few minutes? Check your spam folder, or try again.</p>
      <p className="auth-alt"><Link href="/login">Back to log in</Link></p>
    </div>
  );

  const formError = st.err.form || error || (!ready ? 'Accounts aren’t connected yet. You can still view the demo.' : undefined);
  return (
    <form className="panel auth-form" action={action} noValidate>
      <h1>{signup ? 'Create your account' : 'Log in'}</h1>
      <p className="sub">{signup ? 'Start with the Desert Bloom sample production.' : 'Welcome back to your production workspace.'}</p>
      {notice && !formError && <div className="banner" role="status">{notice}</div>}
      {formError && <div className="banner bad" role="alert">{formError}</div>}
      <input type="hidden" name="next" value={next} />
      {state && <><input type="hidden" name="state" value={state.code} /><span className="chip auth-state">Filming in {state.name}</span></>}
      <button className="btn google" formAction={googleAction} formNoValidate disabled={!ready}><GoogleMark />Continue with Google</button>
      <div className="or" aria-hidden="true"><span>or with your email</span></div>
      {signup && (
        <div className="f"><label htmlFor="name">Your name</label>
          <input id="name" name="name" autoComplete="name" defaultValue={st.name} {...bad('name')} />{msg('name')}</div>
      )}
      <div className="f"><label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={st.email} {...bad('email')} />{msg('email')}</div>
      <div className="f"><label htmlFor="password">Password</label>
        <input id="password" name="password" type={show ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} {...bad('password')} />
        {msg('password') || (signup && <div className="h">At least 8 characters.</div>)}</div>
      <div className="tickrow"><label className="tick"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />Show password</label>{!signup && <Link href="/forgot-password">Forgot password?</Link>}</div>
      <button className="btn pri" disabled={busy}>{busy ? 'One moment…' : signup ? 'Create account' : 'Log in'}</button>
      <button className="btn demo" formAction={demoAction} formNoValidate>View the demo, no account needed</button>
      <p className="auth-alt">{signup ? 'Already have an account? ' : 'New to Fade2stage? '}<Link href={other}>{signup ? 'Log in' : 'Create an account'}</Link></p>
    </form>
  );
}
