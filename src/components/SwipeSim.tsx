'use client';
// "Test a Set Swipe" in the hero: run a sample purchase and watch its flag, the credit and the spend meter change.
import { useState } from 'react';
import { Camera, CircleCheck, CircleX, MapPin, RotateCcw, TriangleAlert } from 'lucide-react';
import { SWIPES, badgeOf, flagOf, meter, usd } from '@/lib/landing';

const ICON = { green: CircleCheck, yellow: TriangleAlert, red: CircleX };

export default function SwipeSim() {
  const [on, setOn] = useState(SWIPES[0].id);
  const [swiped, setSwiped] = useState([SWIPES[0].id]);
  const [fixed, setFixed] = useState(false);
  const s = SWIPES.find((x) => x.id === on)!;
  const flag = flagOf(s, fixed);
  const Icon = ICON[flag];
  const m = meter(swiped, fixed);
  const swipe = (id: string) => { setOn(id); setSwiped((l) => (l.includes(id) ? l : [...l, id])); };
  const reset = () => { setOn(SWIPES[0].id); setSwiped([SWIPES[0].id]); setFixed(false); };
  return (
    <div className="sim">
      <div className="sim-head"><h2>Test a Set Swipe</h2><button type="button" onClick={reset}><RotateCcw aria-hidden />Reset</button></div>
      <p className="sim-where"><MapPin aria-hidden /><span>Purchases for a <b>Las Vegas</b> shoot, checked against Nevada’s film tax credit rules.</span></p>
      <div className="sim-list" role="group" aria-label="Sample purchases">
        {SWIPES.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === on} onClick={() => swipe(x.id)}>
            <i className={`flag ${swiped.includes(x.id) ? flagOf(x, fixed) : ''}`} aria-hidden="true" /><span>{x.seller}</span><b>{usd(x.amount)}</b>
          </button>
        ))}
      </div>
      <div className="sim-out" aria-live="polite" aria-atomic="true">
        <div key={on + flag} className={`sim-badge ${flag}`}><Icon aria-hidden />{badgeOf(s, fixed)}</div>
        {flag === 'yellow'
          ? <button type="button" className="btn sim-fix" onClick={() => setFixed(true)}><Camera aria-hidden />Snap receipt and confirm vendor</button>
          : <p>{s.flag === 'yellow' ? 'The receipt is in and the diner is a Nevada business, so this purchase now counts.' : s.note}</p>}
      </div>
      <div className="meter">
        <div className="meter-top"><span>Audit-Ready Spend</span><b>{m.ready}%</b></div>
        <div className="meter-bar" role="img" aria-label={`${usd(m.green)} audit-ready, ${usd(m.yellow)} needs review, ${usd(m.red)} excluded`}>
          {(['green', 'yellow', 'red'] as const).map((f) => <i key={f} className={f} style={{ width: `${m.total ? (m[f] / m.total) * 100 : 0}%` }} />)}
        </div>
        <div className="meter-sums"><span>{usd(m.green)} of {usd(m.total)} ready</span><span>Est. credit <b>+{usd(m.credit)}</b></span></div>
      </div>
      <small>Simulation with sample purchases. Las Vegas shoots use Nevada’s 15% base credit.</small>
    </div>
  );
}
