import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-side">
        <div className="logo">fade2stage</div>
        <div><h2>Made for your next take.</h2><p>Production spend cards that track the Nevada film tax credit as money is spent.</p></div>
      </div>
      <main className="auth-main">{children}</main>
    </div>
  );
}
