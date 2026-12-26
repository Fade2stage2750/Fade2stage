'use client';
// The card on the hero photo, with a sample purchase under it. Pick another purchase and the answer changes.
import { useState } from 'react';
import DebitCard from './DebitCard';
import { BASE, RURAL, SWIPES, creditFor } from '@/lib/heroSwipes';

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function HeroCard() {
  const [on, setOn] = useState(SWIPES[0].id);
  const s = SWIPES.find((x) => x.id === on)!;
  return (
    <div className="hero-card">
      <DebitCard />
      <div className="swipe">
        <div className="swipe-tabs" role="group" aria-label="Sample purchases">
          {SWIPES.map((x) => <button key={x.id} type="button" aria-pressed={x.id === on} onClick={() => setOn(x.id)}>{x.tab}</button>)}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <p className="swipe-what">{s.seller} — <b>{usd(s.amount)}</b></p>
          <span className={`chip${s.ok ? '' : ' bad'}`}>{s.ok ? `QUALIFIED ${BASE}% + ${RURAL}% RURAL BONUS` : 'DOES NOT QUALIFY'}</span>
          <ul className="swipe-checks">{s.checks.map(([ok, t]) => <li key={t} className={ok ? undefined : 'no'}><span aria-hidden="true">{ok ? '✓' : '✕'}</span>{t}</li>)}</ul>
          <p className="swipe-credit"><span>Estimated Credit</span><b className={s.ok ? undefined : 'none'}>{s.ok ? '+' : ''}{usd(creditFor(s))}</b></p>
        </div>
      </div>
    </div>
  );
}
