// Pieces shared by the public pages.
import Link from 'next/link';
import type { ReactNode } from 'react';
import { demoAction } from '@/app/(auth)/actions';
import { HOME, SITE_NAV } from '@/lib/site';

export const DemoLink = ({ children = 'View the demo, no account needed' }: { children?: ReactNode }) =>
  <form action={demoAction}><button className="ref-link">{children}</button></form>;

/** Each page prints on its own paper colour, like call sheet revisions (see site.css). */
export const PageHead = ({ title, paper, children }: { title: string; paper: 'blue' | 'green' | 'gold'; children: ReactNode }) =>
  <section className="page-head" data-paper={paper}><h1>{title}</h1><p>{children}</p></section>;

export const TryIt = ({ title }: { title: string }) => (
  <section className="site-try">
    <h2 className="big">{title}</h2>
    <div className="ref-cta"><Link href="/signup" className="btn pri">Get started</Link><DemoLink>View the demo</DemoLink></div>
  </section>
);

export const Questions = ({ items }: { items: { q: string; a: string }[] }) => (
  <section aria-labelledby="faq" className="ref-faq">
    <h2 id="faq">Questions</h2>
    {items.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
  </section>
);

export const SiteFooter = () => (
  <footer className="site-foot">
    <div><Link href={HOME} className="logo">fade2stage</Link><p>Production spend cards that track state film incentives as money is spent.</p></div>
    <nav aria-label="Footer">{SITE_NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}<Link href="/login">Log in</Link><DemoLink>View the demo</DemoLink></nav>
    <small>Fade2stage is in early access. Nothing here is legal or tax advice; the state film office decides every claim.</small>
  </footer>
);
