'use client';
// Small building blocks shared by the screens.
import { PRODUCTION } from '@/lib/production';
import type { ReactNode } from 'react';
import { ArrowLeftRight, CreditCard, FileText, Flag, LayoutDashboard, ShieldCheck, UserPlus, Users, Wallet, type LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useStore } from './Store';
import { LogoMark } from './Logo';
import { tagTxt, type Result } from '@/lib/rules';
import { usd } from '@/lib/format';
import type { Tx } from '@/lib/data';

/** Sidebar links: [address, label, icon, section, group]. Group "credit" sits under its own heading. */
export const NAV: [href: string, label: string, icon: LucideIcon, section: string, group: 'main' | 'credit'][] = [
  ['/start', 'Start here', Flag, 'start', 'main'], ['/overview', 'Overview', LayoutDashboard, 'overview', 'main'],
  ['/transactions', 'Purchases', ArrowLeftRight, 'transactions', 'main'], ['/cards', 'Cards', CreditCard, 'cards', 'main'],
  ['/team', 'Team', Users, 'team', 'main'], ['/hiring', 'Crew hiring', UserPlus, 'hiring', 'main'], ['/buckets', 'Department budgets', Wallet, 'buckets', 'main'],
  ['/tax', 'Tax credit rules', ShieldCheck, 'tax', 'credit'], ['/reports', 'Reports', FileText, 'reports', 'credit'],
];

/** The screen a path shows, used for flash banners and nav highlighting. */
export function viewOf(path: string): string {
  const map: Record<string, string> = {
    '/start': 'start', '/overview': 'overview', '/buckets': 'buckets', '/buckets/new': 'new-bucket', '/buckets/import': 'import-budget', '/cards': 'cards', '/cards/new': 'new-card',
    '/cards/camera': 'camera-card', '/cards/camera/add-funds': 'add-funds', '/transactions': 'transactions',
    '/team': 'team', '/hiring': 'hiring', '/hiring/new': 'new-hire', '/tax': 'tax', '/reports': 'reports',
  };
  if (map[path]) return map[path];
  if (path.startsWith('/transactions/')) return 'tx-' + path.slice('/transactions/'.length);
  if (path.startsWith('/hiring/')) return 'hire';
  return 'overview';
}
export const sectionOf = (view: string) =>
  view.startsWith('tx-') ? 'transactions' : ['new-bucket', 'import-budget'].includes(view) ? 'buckets' : ['new-hire', 'hire'].includes(view) ? 'hiring' : ['new-card', 'camera-card', 'add-funds'].includes(view) ? 'cards' : view;

export const txHref = (x: Tx) => '/transactions/' + x.id;

export const Kpi = ({ l, v, s, hl }: { l: ReactNode; v: ReactNode; s: string; hl?: boolean }) => (
  <div className={'panel kpi' + (hl ? ' hl' : '')}><small>{l}</small><b>{v}</b><span>{s}</span></div>
);

export function Foot({ l, r = 'All amounts in USD' }: { l: string; r?: string }) {
  const { reset, toast } = useStore();
  const router = useRouter();
  return (
    <div className="foot">
      <span>{l} · <button onClick={() => { reset(); toast('Demo reset to the starting data'); router.push('/overview'); }}>Reset demo</button></span>
      <span>{r}</span>
    </div>
  );
}

export function FlashBanner({ view }: { view: string }) {
  const { S } = useStore();
  const f = S.flash;
  if (!f || f.view !== view) return null;
  return (
    <div className="banner">
      <svg className="ico" viewBox="0 0 24 24" style={{ width: 22, height: 22, marginTop: 4 }}><path d="m5 12 5 5 9-10" /></svg>
      <div><b>{f.title}</b><p>{f.text}</p></div>
    </div>
  );
}

export function useDone(view: string) {
  const { S } = useStore();
  return S.flash && S.flash.view === view && S.flash.chip ? <span className="done">✓ {S.flash.chip}</span> : null;
}

export const VCard = ({ kind, name, num, right }: { kind: string; name: string; num?: string; right: string }) => (
  <div className="vcard">
    <div className="w"><LogoMark />fade2stage</div><div className="k">{kind}</div>
    <div className="n">••••&nbsp; ••••&nbsp; •••• {num ? <em>{num}</em> : <>&nbsp;••••</>}</div>
    <div className="b"><span>{name}</span><span>{right}</span></div>
  </div>
);

/** Everyday words for each answer, with the official code (QE or NQ) for people who use it. */
export const TAG_WORDS = { QE: ['Counts · 15%', 'QE'], NQ: ['Doesn’t count', 'NQ'], REVIEW: ['Needs review', ''] } as const;
export const TagText = ({ tag }: { tag: Result['tag'] }) => <>{TAG_WORDS[tag][0]}{TAG_WORDS[tag][1] && <span className="code"> {TAG_WORDS[tag][1]}</span>}</>;

export const TagChip = ({ r }: { r: Result }) =>
  <span className={'chip' + (r.tag === 'NQ' ? ' bad' : r.tag === 'REVIEW' ? ' warn' : '')}><TagText tag={r.tag} /></span>;

export const RuleCards = ({ r }: { r: Result }) => (
  <>{r.ch.map((c, i) => (
    <div key={i} className={'rule' + (c.s === 'warn' ? ' warn' : '')} style={c.s === 'fail' ? { background: 'var(--bad-bg)', color: 'var(--bad)' } : undefined}>
      <b>{c.s === 'pass' ? 'PASSED' : c.s === 'warn' ? 'CHECK' : 'NOT QUALIFIED'}&nbsp; ·&nbsp; {c.t}</b>{c.d}
    </div>
  ))}</>
);

export const RulesPanel = ({ r }: { r: Result }) => (
  <div className="panel">
    <h2>{PRODUCTION.state} rules applied</h2>
    <p className="lbl" style={{ margin: '4px 0 14px' }}>SCHEDULE OF QUALIFIED EXPENDITURES · REV. 2021</p>
    <RuleCards r={r} />
    <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>Checks follow the schedule you supplied. They are not legal or tax advice; the state decides in the end what counts.</p>
  </div>
);

export const KV = ({ rows }: { rows: [string, ReactNode][] }) => (
  <>{rows.map(([k, v]) => <div className="kv" key={k}><span>{k}</span><b>{v}</b></div>)}</>
);

export const detailRows = (x: Tx, r: Result, extra: [string, string][] = []): [string, string][] => [
  ['Seller', x.m], ['Amount', usd(x.amt, 2)], ['Seller location', x.v.place || '—'], ['Cardholder', `${x.who} · •• ${x.last}`],
  ['Department · card setup', x.dept], ['Budget code · card setup', `${r.a!.code} ${r.a!.d}`], ['State rule for this code', tagTxt(r.a!)], ...extra,
];
