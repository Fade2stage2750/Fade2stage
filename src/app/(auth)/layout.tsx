import Link from 'next/link';
import type { ReactNode } from 'react';
import { HOME } from '@/lib/site';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-side">
        <Link href={HOME} className="logo">fade2stage</Link>
        <div><h2>Made for your next take.</h2><p>Production spend cards that track state film incentives as money is spent.</p></div>
      </div>
      <main className="auth-main">{children}</main>
    </div>
  );
}
