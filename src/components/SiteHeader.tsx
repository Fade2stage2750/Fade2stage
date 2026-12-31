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
  const close = () => setOpenOn(null); // so does a link to a section of this page
  return (
    <header className="site-top"><div className="wrap">
      <Logo href={HOME} />
      <button type="button" className="btn site-menu" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpenOn(open ? null : path)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="site-nav" aria-label="Main" className={open ? 'open' : undefined}>
        <div className="site-links">{SITE_NAV.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} onClick={close}>{label}</Link>)}</div>
        <Link href="/#how-it-works" className="btn" onClick={close}>Learn more</Link>
        <Link href="/signup" className="btn pri">Get Started</Link>
      </nav>
    </div></header>
  );
}
