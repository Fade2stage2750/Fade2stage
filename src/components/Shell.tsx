'use client';
// The frame around every screen: sidebar, top bar, mobile nav and the toast message.
import { PRODUCTION } from '@/lib/production';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { useStore, findBucket } from './Store';
import { NAV, sectionOf, viewOf } from './ui';
import { Bell, ChevronsUpDown, CircleHelp, Search, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usd } from '@/lib/format';
import Logo from './Logo';
import GuideBar from './GuideBar';
import AccountMenu, { LogoutButton, type ShellUser } from './AccountMenu';
import { STATES, type StateCode } from '@/lib/states';


const linkCls = (on: boolean) => cn('flex items-center gap-4 rounded-md px-2 py-2 mb-1 text-sm no-underline hover:no-underline transition-colors',
  on ? 'bg-good-fill text-good font-semibold' : 'text-foreground hover:bg-muted');

function Links({ section, group }: { section: string; group?: 'main' | 'credit' }) {
  return (
    <>{NAV.filter(n => !group || n[4] === group).map(([href, label, Icon, sec]) => (
      <Link key={href} href={href} className={linkCls(sec === section)} aria-current={sec === section ? 'page' : undefined}>
        <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />{label}
      </Link>
    ))}</>
  );
}

export default function Shell({ user, state, children }: { user: ShellUser; state: StateCode; children: ReactNode }) {
  const filming = STATES[state];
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
          <Logo />
          <Link href={`/choose-state?next=${encodeURIComponent(path)}`} className="mb-6 flex w-full items-center gap-4 rounded-lg border border-border bg-background p-2 text-left no-underline hover:bg-muted hover:no-underline" title="Change the state you’re filming in">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-foreground font-serif text-xs font-bold text-white">{PRODUCTION.name.split(' ').map(w => w[0]).join('')}</span>
            <span className="min-w-0 flex-1"><b className="block truncate text-sm font-medium">{PRODUCTION.name}</b><span className="block truncate text-xs text-muted-foreground">Filming in {filming.name}<span className="sr"> · change state</span></span></span>
            <ChevronsUpDown className="size-4 text-muted-foreground" aria-hidden />
          </Link>
          <nav aria-label="Main">
            <Links section={section} group="main" />
            <div className="mt-6 mb-2 px-2 font-serif text-xs font-semibold text-muted-foreground">Tax credit</div>
            <Links section={section} group="credit" />
          </nav>
          <div className="mt-auto border-t border-border pt-4">
            <button className={linkCls(false) + ' w-full cursor-pointer border-0 bg-transparent'} onClick={t('Help isn’t part of this prototype')}><CircleHelp className="size-4" strokeWidth={1.75} aria-hidden />Help and support</button>
            <button className={linkCls(false) + ' w-full cursor-pointer border-0 bg-transparent'} onClick={t('Settings aren’t part of this prototype')}><Settings className="size-4" strokeWidth={1.75} aria-hidden />Settings</button>
            <a href="https://github.com/Fade2stage2750/Fade2stage/blob/main/CHANGELOG.md" target="_blank" rel="noreferrer" className="mt-2 block px-2 text-xs text-muted-foreground no-underline" title="What changed in each version">Version {process.env.NEXT_PUBLIC_APP_VERSION}</a>
          </div>
        </aside>
        <div>
          <div className="mtop"><div className="mbar"><Logo /><div className="flex items-center gap-4"><Link className="mout no-underline hover:no-underline" href={`/choose-state?next=${encodeURIComponent(path)}`} aria-label={`Filming in ${filming.name}. Change state`}>{filming.name} ▾</Link><LogoutButton className="mout" demo={user.demo} /></div></div><nav aria-label="Main"><Links section={section} /></nav></div>
          <div>
          <header className="top">
            <div className="crumb">Workspace<i>/</i><b>Desert Bloom</b></div>
            <button className="search" onClick={t('Search isn’t connected in this prototype')}><Search className="size-4" aria-hidden />Search…<kbd>⌘ K</kbd></button>
            <button className="iconbtn" aria-label="Notifications" onClick={t('No new notifications')}><Bell className="size-4" aria-hidden /></button>
            <AccountMenu user={user} />
          </header>
          <main>
            {!filming.rulesReady && (
              <div className="banner vio" role="note"><div>
                <b>{filming.name} rules are coming soon</b>
                <p>Until they’re added, the sample production below uses Nevada’s rules so you can see how Fade2stage works. <Link href={`/choose-state?next=${encodeURIComponent(path)}`}>Change state</Link></p>
              </div></div>
            )}
            <div className="view" key={path}>{children}</div><GuideBar view={view} /></main>
          </div>
        </div>
      </div>
      <div className={'toast' + (toastOn ? ' show' : '')} role="status">{toastText}</div>
    </>
  );
}
