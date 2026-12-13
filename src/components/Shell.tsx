'use client';
// The frame around every screen: sidebar, top bar, mobile nav and the toast message.
import { PRODUCTION } from '@/lib/production';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { useStore, findBucket } from './Store';
import { ICONS, NAV, sectionOf, viewOf } from './ui';
import { usd } from '@/lib/format';
import GuideBar from './GuideBar';
import AccountMenu, { LogoutButton, type ShellUser } from './AccountMenu';

function Nav({ section }: { section: string }) {
  return (
    <>{NAV.map(([href, label, icon, sec]) => (
      <Link key={href} href={href} className={sec === section ? 'on' : ''} aria-current={sec === section ? 'page' : undefined}>
        <svg viewBox="0 0 24 24">{ICONS[icon]}</svg>{label}
      </Link>
    ))}</>
  );
}

export default function Shell({ user, children }: { user: ShellUser; children: ReactNode }) {
  const { update, toast, toastText, toastOn } = useStore();
  const path = usePathname();
  const view = viewOf(path);
  const prev = useRef('');

  // On every screen change: drop banners meant for other screens, clear form errors,
  // forget an unfinished card form, and show the "first card" banner on the buckets page once.
  useEffect(() => {
    if (prev.current === view) return;
    const was = prev.current;
    prev.current = view;
    update(s => {
      if (s.flash && s.flash.view !== view) s.flash = null;
      s.err = {};
      if (!s.seen.includes(view)) s.seen.push(view);
      if (was === 'new-card' && view !== 'new-card') s.nc = null;
      if (view === 'buckets' && s.bucketFlash) {
        const b = findBucket(s, s.bucketFlash.id);
        if (b) s.flash = { view: 'buckets', title: `${b.name} has its first card`, text: `${s.bucketFlash.name} · not active yet. The budget and what’s left in it stay at ${usd(b.alloc - b.spent)}.`, chip: 'Card linked' };
        s.bucketFlash = null;
      }
    });
    // A link to part of a page (like /tax#tester) lands on that part; anything else starts at the top.
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    else window.scrollTo(0, 0);
  }, [view, update]);

  // On small screens, tables stack into label/value rows. Each cell gets its column name as a label.
  useEffect(() => {
    const label = () => {
      for (const c of document.querySelectorAll<HTMLTableCellElement>('.stack td:not([data-l])')) {
        let i = 0, p: Element | null = c;
        while ((p = p.previousElementSibling)) i += (p as HTMLTableCellElement).colSpan;
        c.dataset.l = c.closest('table')?.rows[0]?.cells[i]?.textContent || '';
      }
    };
    label();
    const mo = new MutationObserver(label);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  const section = sectionOf(view);
  const t = (text: string) => () => toast(text);
  return (
    <>
      <div className="app">
        <aside>
          <div className="logo">fade2stage</div>
          <button className="prod" onClick={t('One production in this prototype')}><small>CURRENT PRODUCTION</small><b>{PRODUCTION.name} ⌄</b><span>Feature film · {PRODUCTION.state}</span></button>
          <nav><Nav section={section} /></nav>
          <div className="side-foot">
            <div className="take"><b>Made for your next take.</b>One production.<br />One paper trail.</div>
            <button className="side-btn" onClick={t('Help isn’t part of this prototype')}><svg className="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5M12 16.5v.5" /></svg>Help &amp; support</button>
            <button className="side-btn" onClick={t('Settings aren’t part of this prototype')}><svg className="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></svg>Settings</button>
            <div className="tiny">FADE2STAGE · PRODUCTION SPEND</div>
          </div>
        </aside>
        <div>
          <div className="mtop"><div className="mbar"><div className="logo">fade2stage</div><LogoutButton className="mout" demo={user.demo} /></div><nav><Nav section={section} /></nav></div>
          <header className="top">
            <div className="crumb">Workspace<i>/</i><b>Desert Bloom</b></div>
            <button className="search" onClick={t('Search isn’t connected in this prototype')}><svg className="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></svg>Search anything…<kbd>⌘ K</kbd></button>
            <button className="iconbtn" aria-label="Notifications" onClick={t('No new notifications')}><svg className="ico" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4" /></svg></button>
            <AccountMenu user={user} />
          </header>
          <main><div className="view" key={path}>{children}</div><GuideBar view={view} /></main>
        </div>
      </div>
      <div className={'toast' + (toastOn ? ' show' : '')} role="status">{toastText}</div>
    </>
  );
}
