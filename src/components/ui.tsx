'use client';
// Small building blocks shared by the screens.
import { PRODUCTION } from '@/lib/production';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from './Store';
import { tagTxt, type Result } from '@/lib/rules';
import { usd } from '@/lib/format';
import type { Tx } from '@/lib/data';

export const ICONS: Record<string, ReactNode> = {
  grid: <><rect x="4" y="4" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" /></>,
  wallet: <><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="M3.5 9.5h17" /></>,
  swap: <path d="M4 8h15l-3-3M20 16H5l3 3" />,
  card: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 15h3" /></>,
  people: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5a3 3 0 0 1 0 6M17.5 14a5 5 0 0 1 3 5" /></>,
  shield: <><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z" /><path d="m9 12 2 2 4-4" /></>,
  flag: <><path d="M5 21V4" /><path d="M5 4h11l-2 4 2 4H5" /></>,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
};

export const NAV: [href: string, label: string, icon: string, section: string][] = [
  ['/start', 'Start here', 'flag', 'start'], ['/', 'Overview', 'grid', 'overview'], ['/buckets', 'Department budgets', 'wallet', 'buckets'], ['/transactions', 'Purchases', 'swap', 'transactions'],
  ['/cards', 'Department cards', 'card', 'cards'], ['/vendors', 'Vendors', 'people', 'vendors'], ['/tax', 'Tax credit rules', 'shield', 'tax'], ['/reports', 'Reports', 'doc', 'reports'],
];

/** The screen a path shows, used for flash banners and nav highlighting. */
export function viewOf(path: string): string {
  const map: Record<string, string> = {
    '/start': 'start', '/': 'overview', '/buckets': 'buckets', '/buckets/new': 'new-bucket', '/cards': 'cards', '/cards/new': 'new-card',
    '/cards/camera': 'camera-card', '/cards/camera/add-funds': 'add-funds', '/transactions': 'transactions',
    '/vendors': 'vendors', '/tax': 'tax', '/reports': 'reports',
  };
  if (map[path]) return map[path];
  if (path.startsWith('/transactions/')) return 'tx-' + path.slice('/transactions/'.length);
  return 'overview';
}
export const sectionOf = (view: string) =>
  view.startsWith('tx-') ? 'transactions' : view === 'new-bucket' ? 'buckets' : ['new-card', 'camera-card', 'add-funds'].includes(view) ? 'cards' : view;

export const txHref = (x: Tx) => '/transactions/' + x.id;

export const Kpi = ({ l, v, s, hl }: { l: ReactNode; v: ReactNode; s: string; hl?: boolean }) => (
  <div className={'panel kpi' + (hl ? ' hl' : '')}><small>{l}</small><b>{v}</b><span>{s}</span></div>
);

export function Foot({ l, r = 'All amounts in USD' }: { l: string; r?: string }) {
  const { reset, toast } = useStore();
  const router = useRouter();
  return (
    <div className="foot">
      <span>{l} · <button onClick={() => { reset(); toast('Demo reset to the starting data'); router.push('/'); }}>Reset demo</button></span>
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
    <div className="w">fade2stage</div><div className="k">{kind}</div>
    <div className="n">••••&nbsp; ••••&nbsp; •••• {num ? <em>{num}</em> : <>&nbsp;••••</>}</div>
    <div className="b"><span>{name}</span><span>{right}</span></div>
  </div>
);

/** Everyday words for each answer, with the official code (QE or NQ) for people who use it. */
export const TAG_WORDS = { QE: ['Counts · 15%', 'QE'], NQ: ['Doesn’t count', 'NQ'], REVIEW: ['Needs review', ''] } as const;
export const TagText = ({ tag }: { tag: Result['tag'] }) => <>{TAG_WORDS[tag][0]}{TAG_WORDS[tag][1] && <span className="code"> {TAG_WORDS[tag][1]}</span>}</>;

export const TagChip = ({ r }: { r: Result }) =>
  <span className={'chip' + (r.tag === 'NQ' ? ' grey' : r.tag === 'REVIEW' ? ' warn' : '')}><TagText tag={r.tag} /></span>;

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
    <p style={{ fontSize: 11, color: 'var(--muted)', margin: 0 }}>Checks follow the schedule you supplied. They are not legal or tax advice; the state decides in the end what counts.</p>
  </div>
);

export const KV = ({ rows }: { rows: [string, ReactNode][] }) => (
  <>{rows.map(([k, v]) => <div className="kv" key={k}><span>{k}</span><b>{v}</b></div>)}</>
);

export const detailRows = (x: Tx, r: Result, extra: [string, string][] = []): [string, string][] => [
  ['Seller', x.m], ['Amount', usd(x.amt, 2)], ['Seller location', x.v.place || '—'], ['Cardholder', `${x.who} · •• ${x.last}`],
  ['Department · card setup', x.dept], ['Budget code · card setup', `${r.a!.code} ${r.a!.d}`], ['State rule for this code', tagTxt(r.a!)], ...extra,
];
