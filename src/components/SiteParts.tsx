// Pieces shared by the public pages.
import Link from 'next/link';
import type { ReactNode } from 'react';
import { FOOT_NAV, HOME, SITE_NAV } from '@/lib/site';
import Logo from './Logo';

/** A plain link on purpose: /demo sets a cookie and opens the app, so it must not be loaded ahead of time. */
export const DemoLink = ({ children = 'View the demo, no account needed', className = 'btn' }: { children?: ReactNode; className?: string }) =>
  // eslint-disable-next-line @next/next/no-html-link-for-pages
  <a href="/demo" className={className}>{children}</a>;

export const PageHead = ({ title, tag, children }: { title: string; tag?: string; children: ReactNode }) =>
  <section className="page-head">{tag && <span className="chip">{tag}</span>}<h1>{title}</h1><p>{children}</p></section>;

export const TryIt = ({ title }: { title: string }) => (
  <section className="site-try"><div>
    <h2>{title}</h2>
    <div className="cta-row"><Link href="/signup" className="btn pri">Create Free Account →</Link><DemoLink>View the demo</DemoLink></div>
  </div></section>
);

export const Questions = ({ items }: { items: { q: string; a: string }[] }) => (
  <section aria-labelledby="faq" className="ref-faq">
    <h2 id="faq">Questions</h2>
    <div className="panel">{items.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
  </section>
);

export const SiteFooter = () => (
  <footer className="site-foot"><div className="wrap">
    <div><Logo href={HOME} /><p>Production spend cards that track state film incentives as money is spent.</p></div>
    <nav aria-label="Footer">{[...SITE_NAV, ...FOOT_NAV].map(([href, label]) => href === '/demo' ? <DemoLink key={href} className="">{label}</DemoLink> : <Link key={href} href={href}>{label}</Link>)}<Link href="/login">Log in</Link></nav>
    <small>Fade2stage is in early access. Nothing here is legal or tax advice; the state film office decides every claim.</small>
  </div></footer>
);
