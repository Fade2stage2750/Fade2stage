'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { HOME, SITE_NAV } from '@/lib/site';
import Logo from './Logo';

export default function SiteHeader() {
  const path = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path; // moving to another page closes the menu
  return (
    <header className="site-top"><div className="wrap">
      <Logo href={HOME} />
      <button type="button" className="btn site-menu" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpenOn(open ? null : path)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="site-nav" aria-label="Main" className={open ? 'open' : undefined}>
        <div className="site-links">{SITE_NAV.map(([href, label]) => href === '/demo'
          // A plain link: /demo sets a cookie and opens the app, so it must not be loaded ahead of time.
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          ? <a key={href} href={href}>{label}</a>
          : <Link key={href} href={href} aria-current={path === href ? 'page' : path.startsWith(`${href}/`) ? 'true' : undefined}>{label}</Link>)}</div>
        <Link href="/login">Log in</Link>
        <Link href="/signup" className="btn dark">Create Account</Link>
      </nav>
    </div></header>
  );
}
