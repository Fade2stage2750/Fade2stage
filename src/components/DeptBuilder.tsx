'use client';
// The department card builder on the home page: pick a department, set its cap, freeze its card, snap a receipt.
import { useState, type KeyboardEvent } from 'react';
import { Camera, CircleCheck, CircleX, Lock, RotateCcw, Snowflake, TriangleAlert } from 'lucide-react';
import DebitCard from './DebitCard';
import { DEPTS, creditOn, decide, usd } from '@/lib/landing';

type Settings = { cap: number; frozen: boolean; snapped: boolean };
const START: Record<string, Settings> = Object.fromEntries(DEPTS.map((d) => [d.id, { cap: d.cap, frozen: false, snapped: false }]));

export default function DeptBuilder() {
  const [on, setOn] = useState(DEPTS[0].id);
  const [all, setAll] = useState(START);
  const d = DEPTS.find((x) => x.id === on)!;
  const { cap, frozen, snapped } = all[on];
  const set = (p: Partial<Settings>) => setAll((a) => ({ ...a, [on]: { ...a[on], ...p } }));
  const result = decide(d, cap, frozen);
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = DEPTS[(DEPTS.findIndex((x) => x.id === on) + step + DEPTS.length) % DEPTS.length].id;
    setOn(next); document.getElementById(`dept-${next}`)?.focus();
  };
  return (
    <div className="dept">
      <div className="dept-tabs" role="tablist" aria-label="Departments" onKeyDown={keys}>
        {DEPTS.map((x) => <button key={x.id} id={`dept-${x.id}`} type="button" role="tab" aria-selected={x.id === on} aria-controls="dept-panel" tabIndex={x.id === on ? 0 : -1} onClick={() => setOn(x.id)}>{x.name}</button>)}
      </div>
      <div className="panel dept-panel" id="dept-panel" role="tabpanel" aria-labelledby={`dept-${on}`}>
        <div className="dept-card">
          <div className={`dept-face${frozen ? ' frozen' : ''}`}><DebitCard dept={d.name} last4={d.last4} cap={usd(cap)} />{frozen && <span className="dept-ice"><Snowflake aria-hidden />Frozen</span>}</div>
          <p className="dept-spent"><span>Spent so far</span><b>{usd(d.spent)}</b></p>
          <div className="bar"><i style={{ width: `${Math.min(100, (d.spent / cap) * 100)}%` }} /></div>
        </div>
        <div className="dept-set">
          <label htmlFor="dept-cap">Spending limit <b>{usd(cap)}</b></label>
          <input id="dept-cap" type="range" min={1000} max={d.max} step={500} value={cap} aria-valuetext={usd(cap)} onChange={(e) => set({ cap: +e.target.value })} />
          <div className="ref-ends"><span>$1,000</span><span>{usd(d.max)}</span></div>
          <button type="button" className="switch" role="switch" aria-checked={frozen} onClick={() => set({ frozen: !frozen })}><span><Lock aria-hidden />Freeze this card</span><i aria-hidden="true" /></button>
          <div className={`dept-next ${result === 'ok' ? 'green' : 'red'}`} aria-live="polite">
            <small>Next purchase: {d.vendor}, {usd(d.amount)}</small>
            <b>{result === 'ok' ? <CircleCheck aria-hidden /> : <CircleX aria-hidden />}{{ ok: 'Approved, within the cap', over: 'Declined, over the cap', frozen: 'Declined, card is frozen' }[result]}</b>
          </div>
        </div>
        <div className="phone">
          <div className="phone-top"><b>{snapped ? 'Receipt captured' : 'Snap receipt'}</b><span>{d.name}</span></div>
          <div className={`phone-view${snapped ? ' got' : ''}`} key={on}>
            <div className="slip" aria-hidden="true"><b>{d.vendor}</b><span>{d.city}</span><hr /><p><span>{d.item}</span></p><p className="tot"><span>TOTAL</span><span>{usd(d.amount)}</span></p></div>
          </div>
          <div className="phone-out" aria-live="polite">{snapped
            ? <><p><span>Vendor match</span><b>{d.vendor}</b></p><p><span>Location</span><b>{d.city}</b></p><p><span>W-9</span><b className={`w9 ${d.w9 ? 'green' : 'yellow'}`}>{d.w9 ? <CircleCheck aria-hidden /> : <TriangleAlert aria-hidden />}{d.w9 ? 'On file' : 'Missing, request it'}</b></p><p><span>Est. credit</span><b>{d.w9 ? `+${usd(creditOn(d.amount))}` : 'Waiting on W-9'}</b></p></>
            : <p className="phone-hint">Take a photo and the vendor is looked up for you.</p>}</div>
          <button type="button" className={`btn${snapped ? '' : ' pri'}`} onClick={() => set({ snapped: !snapped })}>{snapped ? <><RotateCcw aria-hidden />Try again</> : <><Camera aria-hidden />Snap receipt</>}</button>
        </div>
      </div>
      <p className="sim-note">Interactive preview with sample vendors and amounts.</p>
    </div>
  );
}
