'use client';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { resetAction, type ResetState } from '@/app/(auth)/reset-actions';

export default function ResetForm({ token, valid }: { token: string; valid: boolean }) {
  const [st, action, busy] = useActionState<ResetState, FormData>(resetAction, {});
  const [show, setShow] = useState(false);
  if (!valid || st.expired) return (
    <div className="panel auth-form">
      <h1>This link doesn’t work</h1>
      <p className="sub">Reset links work once, for 1 hour. Ask for a new one and use the latest email.</p>
      <Link className="btn pri" href="/forgot-password">Get a new link</Link>
      <p className="auth-alt"><Link href="/login">Back to log in</Link></p>
    </div>
  );
  const type = show ? 'text' : 'password';
  const bad = st.err ? { 'aria-invalid': true, 'aria-describedby': 'pw-err' } : {};
  return (
    <form className="panel auth-form" action={action} noValidate>
      <h1>Choose a new password</h1>
      <p className="sub">This logs you out on every device.</p>
      <input type="hidden" name="token" value={token} />
      <div className="f"><label htmlFor="password">New password</label>
        <input id="password" name="password" type={type} autoComplete="new-password" {...bad} /><div className="h">At least 8 characters.</div></div>
      <div className="f"><label htmlFor="confirm">New password again</label>
        <input id="confirm" name="confirm" type={type} autoComplete="new-password" {...bad} />
        {st.err && <div className="err" id="pw-err" role="alert">{st.err}</div>}</div>
      <label className="tick"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />Show passwords</label>
      <button className="btn pri" disabled={busy}>{busy ? 'One moment…' : 'Save new password'}</button>
    </form>
  );
}
