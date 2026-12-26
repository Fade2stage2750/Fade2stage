import type { ReactNode } from 'react';
import DebitCard from '@/components/DebitCard';
import HeroScene, { LocationBadge } from '@/components/HeroScene';
import Logo from '@/components/Logo';
import { HOME } from '@/lib/site';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-side">
        <HeroScene /><LocationBadge />
        <Logo href={HOME} />
        <div><DebitCard /><h2>Made for your next take.</h2><p>Production spend cards that track state film incentives as money is spent.</p></div>
      </div>
      <main className="auth-main">{children}</main>
    </div>
  );
}
