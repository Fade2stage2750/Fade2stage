'use client';
// The comparison table on the home page. On a phone only the picked side shows; on wider screens it is highlighted.
import { useState } from 'react';
import { Check, X } from 'lucide-react';

const OLD = 'Traditional Cards & Petty Cash', NEW = 'Fade2stage Compliance Card';
const ROWS = [
  ['Tax Credit Qualification', 'Sorted manually weeks later at wrap', 'Flagged automatically at point of sale'],
  ['Missing Vendor W-9s', 'Discovered too late during CPA audit', 'Caught immediately with Yellow-flag alerts', 'soon'],
  ['Department Spend Control', 'Shared cards or loose cash envelopes', 'Individual virtual/physical cards with hard caps', 'soon'],
  ['Accounting & Audit Prep', 'Shoeboxes of receipts and manual spreadsheets', 'Audit-ready exports formatted for CPAs & QuickBooks', 'soon'],
];

export default function Compare() {
  const [side, setSide] = useState<'old' | 'new'>('new');
  return (
    <>
      <div className="seg" role="group" aria-label="Compare">
        <button type="button" aria-pressed={side === 'old'} onClick={() => setSide('old')}>{OLD}</button>
        <button type="button" aria-pressed={side === 'new'} onClick={() => setSide('new')}>{NEW}</button>
      </div>
      <div className="panel cmp" data-side={side}>
        <table>
          <thead><tr><th scope="col"><span className="sr-only">What you’re comparing</span></th><th scope="col" className="old">{OLD}</th><th scope="col" className="new">{NEW}</th></tr></thead>
          <tbody>{ROWS.map(([what, a, b, soon]) => <tr key={what}><th scope="row">{what}</th><td className="old"><div><X aria-hidden />{a}</div></td><td className="new"><div><Check aria-hidden /><span>{b}{soon && <em className="chip warn">Coming soon</em>}</span></div></td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
