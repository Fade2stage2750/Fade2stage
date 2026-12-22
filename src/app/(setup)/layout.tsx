import type { ReactNode } from 'react';
import { requireViewer } from '@/lib/server/session';

// Steps between logging in and the app, like picking the state. Needs a logged-in user or a demo visitor.
export default async function SetupLayout({ children }: { children: ReactNode }) {
  await requireViewer();
  return (
    <div className="auth">
      <div className="auth-side">
        <div className="logo">fade2stage</div>
        <div><h2>Every state, its own rules.</h2><p>Fade2stage checks spending against the film incentive of the state you’re filming in.</p></div>
      </div>
      <main className="auth-main">{children}</main>
    </div>
  );
}
