'use client';
// The sign up and log in form. The server does the checking; this shows the result.
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { demoAction, loginAction, signupAction, type AuthState } from '@/app/(auth)/actions';

export default function AuthForm({ mode, next, notice }: { mode: 'login' | 'signup'; next: string; notice?: string }) {
  const signup = mode === 'signup';
  const [st, action, busy] = useActionState<AuthState, FormData>(signup ? signupAction : loginAction, { err: {} });
  const [show, setShow] = useState(false);
  const other = (signup ? '/login' : '/signup') + (next === '/' ? '' : '?next=' + encodeURIComponent(next));
  const bad = (k: 'name' | 'email' | 'password') => st.err[k] ? { 'aria-invalid': true, 'aria-describedby': k + '-err' } : {};
  const msg = (k: 'name' | 'email' | 'password') => st.err[k] && <div className="err" id={k + '-err'} role="alert">{st.err[k]}</div>;
  return (
    <form className="panel auth-form" action={action} noValidate>
      <h1>{signup ? 'Create your account' : 'Log in'}</h1>
      <p className="sub">{signup ? 'Start with the Desert Bloom sample production.' : 'Welcome back to your production workspace.'}</p>
      {notice && !st.err.form && <div className="banner" role="status">{notice}</div>}
      {st.err.form && <div className="banner bad" role="alert">{st.err.form}</div>}
      <input type="hidden" name="next" value={next} />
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
      <button className="btn demo" formAction={demoAction}>View the demo, no account needed</button>
      <p className="auth-alt">{signup ? 'Already have an account? ' : 'New to Fade2stage? '}<Link href={other}>{signup ? 'Log in' : 'Create an account'}</Link></p>
    </form>
  );
}
