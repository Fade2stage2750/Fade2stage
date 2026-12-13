// The Nevada rules engine. Pure functions with no browser code, so the screens,
// the purchase tester, the /api/check route and the Stripe webhook all share it.
import { RULES, SECT, type RuleTag } from './schedule';

export type Account = { code: string; d: string; q: 0 | 1; t: RuleTag; c: string; sec: string };

export const ACC: Record<string, Account> = {};
for (const r of RULES) ACC[r[0]] = { code: r[0], d: r[1], q: r[2], t: r[3], c: r[4], sec: SECT[r[0].slice(0, 4)] || '' };

export const TAGS: [tag: string, means: string, type: 'Labor' | 'Expense', rate: string, note: string][] = [
  ['AR', 'Above-the-line Nevada resident', 'Labor', '15%', 'Must complete residency form'],
  ['ANR', 'Above-the-line non-Nevada resident', 'Labor', '12%', ''],
  ['BR', 'Below-the-line Nevada resident', 'Labor', '15%', 'Must complete residency form'],
  ['BNR', 'Below-the-line non-Nevada resident', 'Labor', '0%', ''],
  ['QE', 'Nevada qualified expense', 'Expense', '15%', 'Must meet the definition of a Nevada business'],
  ['NQ', 'Non-qualified expense', 'Expense', '0%', ''],
];

/** Expense accounts (as opposed to labor), the only ones card purchases are checked against. */
export const isExp = (a?: Account) => !!a && (a.t === 'QE' || a.t === 'NQ' || a.t === 'MIX');
export const isLabor = (a?: Account) => !!a && (a.t === 'ATL' || a.t === 'BTL');

export const tagTxt = (a: Account) =>
  !a.q ? 'NQ · never qualifies' : a.t === 'ATL' ? 'AR or ANR · labor' : a.t === 'BTL' ? 'BR or BNR · labor' : a.t === 'MIX' ? 'BR/BNR/QE/NQ' : 'QE or NQ';

export const lineHint = (a?: Account) =>
  !a ? '' : !a.q
    ? 'This line never qualifies (NQ) on the Nevada schedule. Purchases still work but earn no credit.'
    : `QE at 15% when the vendor is a Nevada business, otherwise NQ.${a.c ? ' ' + a.c + '.' : ''}`;

/** What is known about the vendor and the purchase. null means not known yet. */
export type VendorFacts = {
  nv?: boolean | null; // meets NRS 360.7583 (Nevada location, FTE employee, registration)
  place?: string;
  agency?: boolean; // bought through a Nevada travel or insurance agency
  resident?: boolean | null; // box/kit rental paid to a Nevada resident
  nvMiles?: boolean; // only Nevada miles claimed
  pt?: string; // 'yes' when the vendor passed property through from out of state
  dealer?: boolean; // vendor regularly deals in that property
};

export type Purchase = { acct: string; amt: number; dept: string; v?: VendorFacts };
export type CheckStatus = 'pass' | 'warn' | 'fail';
export type Check = { s: CheckStatus; t: string; d: string };
export type Tag = 'QE' | 'NQ' | 'REVIEW';
export type Result = { tag: Tag; rate: number; credit: number; ch: Check[]; a?: Account };

/** Checks one card purchase against the schedule. Returns the tag, rate, estimated credit and every check that ran. */
export function check(x: Purchase): Result {
  const a = ACC[x.acct], v = x.v || {}, ch: Check[] = [];
  const P = (t: string, d: string) => ch.push({ s: 'pass', t, d });
  const W = (t: string, d: string) => ch.push({ s: 'warn', t, d });
  const F = (t: string, d: string) => ch.push({ s: 'fail', t, d });
  P('Production match', 'Card is assigned to Desert Bloom.');
  if (!a) W('Budget line missing', 'The card has no account from the Nevada schedule.');
  else {
    P('Budget code matched', `${x.dept} → ${a.code} ${a.d} (${tagTxt(a)}).`);
    if (!a.q) F('Account never qualifies', `${a.code} ${a.d} is marked NO on the schedule, so it is tagged NQ at 0%.`);
    else if (isLabor(a)) W('Labor account', 'This is a labor line (AR/ANR/BR/BNR). Fade2stage covers card purchases only, so labor isn’t checked yet.');
    else {
      if (/travel agency/i.test(a.c)) (v.agency ? P : F)('Nevada travel agency', v.agency ? 'Booked through a Nevada travel agency.' : 'Travel qualifies only if purchased through a Nevada travel agency. This was booked directly.');
      if (/insurance agency/i.test(a.c)) (v.agency ? P : F)('Nevada insurance agency', v.agency ? 'Bought through a Nevada insurance agency.' : 'Insurance qualifies only if purchased through a Nevada insurance agency.');
      const kit = /residents only/i.test(a.c);
      if (kit) (v.resident === true ? P : v.resident === false ? F : W)('Nevada residents only',
        v.resident === true ? 'Box/kit rental paid to a Nevada resident crew member.'
          : v.resident === false ? 'Box/kit rentals qualify only when paid to a Nevada resident. This crew member isn’t one.'
            : 'Box/kit rentals qualify only when paid to a Nevada resident crew member. Residency not confirmed.');
      if (/portion driven/i.test(a.c)) (v.nvMiles ? P : W)('Nevada miles only', v.nvMiles ? 'Only the miles driven in Nevada are claimed.' : 'Only the portion driven in Nevada qualifies. Split out the Nevada miles.');
      if (!ch.some(c => c.s === 'fail') && !(kit && v.resident === true)) {
        if (v.nv === true) P('Nevada business', 'Confirmed at review from the receipt and vendor details: Nevada physical location, at least one full-time equivalent employee in Nevada, and registered to transact business in Nevada (NRS 360.7583).');
        else if (v.nv === false) F('Not a Nevada business', `Vendor (${v.place || 'out of state'}) doesn’t meet NRS 360.7583: a Nevada location, a full-time equivalent employee in Nevada and Nevada registration. QE requires all three, so this purchase is NQ.`);
        else W('Nevada business not verified', `Vendor location: ${v.place || 'Nevada'}. Nothing confirms it meets NRS 360.7583 (Nevada location, a full-time equivalent employee in Nevada, registration). A reviewer assesses it from the receipt.`);
        if (v.pt === 'yes') (v.dealer ? P : W)('Pass-through property', v.dealer ? 'Vendor sourced it out of state and regularly deals in this kind of property. Counts toward the 50% pass-through limit.' : 'Vendor sourced it out of state. It qualifies only if the vendor regularly deals in this kind of property.');
      }
    }
  }
  const tag: Tag = ch.some(c => c.s === 'fail') ? 'NQ' : ch.some(c => c.s === 'warn') ? 'REVIEW' : 'QE';
  const rate = tag === 'QE' ? 15 : 0;
  return { tag, rate, credit: (x.amt * rate) / 100, ch, a };
}

/** Rules grouped by schedule section (first four digits), for budget-line pickers. */
export function bySection(): Record<string, Account[]> {
  const g: Record<string, Account[]> = {};
  for (const r of RULES) { const a = ACC[r[0]], k = a.code.slice(0, 4); (g[k] = g[k] || []).push(a); }
  return g;
}

export { RULES, SECT };
