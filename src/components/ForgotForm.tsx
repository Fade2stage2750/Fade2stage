'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { forgotAction, type ForgotState } from '@/app/(auth)/reset-actions';

export default function ForgotForm() {
  const [st, action, busy] = useActionState<ForgotState, FormData>(forgotAction, {});
  const back = <p className="auth-alt"><Link href="/login">Back to log in</Link></p>;
  if (st.sent) return (
    <div className="panel auth-form" role="status">
      <h1>Check your email</h1>
      <p className="sub">If {st.email} has an account, we’ve sent a link to reset the password. It works once. No email after a few minutes? Check your spam folder.</p>
      {back}
    </div>
  );
  return (
    <form className="panel auth-form" action={action} noValidate>
      <h1>Forgot your password?</h1>
      <p className="sub">Enter your email and we’ll send you a link to choose a new one.</p>
      <div className="f"><label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={st.email} aria-invalid={st.err ? true : undefined} aria-describedby={st.err ? 'email-err' : undefined} />
        {st.err && <div className="err" id="email-err" role="alert">{st.err}</div>}</div>
      <button className="btn pri" disabled={busy}>{busy ? 'One moment…' : 'Send reset link'}</button>
      {back}
    </form>
  );
}
