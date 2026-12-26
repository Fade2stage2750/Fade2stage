'use client';
// The home page's example: tap a purchase to see whether it counts. The answers come from the app's own rules.
import { useState } from 'react';

export type SpendRow = { id: string; seller: string; what: string; amount: string; tone: '' | 'warn' | 'bad'; answer: string; why: string; back: string };

export default function SpendDemo({ rows }: { rows: SpendRow[] }) {
  const [on, setOn] = useState(rows[0].id);
  const row = rows.find((r) => r.id === on)!;
  return (
    <div className="panel spend">
      <div className="spend-head"><b>Desert Bloom</b><span>Sample film, Las Vegas</span></div>
      <div role="group" aria-label="Sample purchases">
        {rows.map((r) => (
          <button key={r.id} type="button" className="spend-row" aria-pressed={r.id === on} onClick={() => setOn(r.id)}>
            <span><b>{r.seller}</b><small>{r.what}</small></span>
            <span className="spend-amt">{r.amount}<span className={`chip ${r.tone}`}>{r.answer}</span></span>
          </button>
        ))}
      </div>
      <div className={`spend-why ${row.tone}`} aria-live="polite"><b>{row.back}</b><p>{row.why}</p><span key={row.id} className="stamp" aria-hidden="true">{row.answer}</span></div>
    </div>
  );
}
