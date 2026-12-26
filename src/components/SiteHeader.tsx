'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { HOME, SITE_NAV } from '@/lib/site';

export default function SiteHeader() {
  const path = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path; // moving to another page closes the menu
  return (
    <header className="site-top">
      <Link href={HOME} className="logo">fade2stage</Link>
      <button type="button" className="btn site-menu" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpenOn(open ? null : path)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="site-nav" aria-label="Main" className={open ? 'open' : undefined}>
        {SITE_NAV.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? 'page' : path.startsWith(href + '/') ? 'true' : undefined}>{label}</Link>)}
        <Link href="/login" className="site-login">Log in</Link>
        <Link href="/signup" className="btn pri">Get started</Link>
      </nav>
    </header>
  );
}
