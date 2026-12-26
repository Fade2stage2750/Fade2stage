'use client';
// The clickable US map on /incentives. Green opens an account, blue has a waitlist, grey has no incentive.
// The shapes are for the mouse and touch; the "Choose a state" list does the same job for keyboards, screen readers and tiny states.
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { joinWaitlistAction } from '@/app/(site)/incentives/actions';
import { MAX_EMAIL, checkWaitlist, noneText, statusOf, type Status } from '@/lib/incentives';
import { STATE_SHAPES, VEGAS } from '@/lib/usMap';

const LEGEND: [Status, string, string][] = [
  ['live', 'Open Account Now', 'Nevada'],
  ['soon', 'Coming Soon', 'Has an incentive, not supported yet'],
  ['none', 'No State Incentives', 'No program open right now'],
];
// Nevada is drawn last so its outline sits on top.
const SHAPES = [...STATE_SHAPES].sort(([a], [b]) => Number(statusOf(a) === 'live') - Number(statusOf(b) === 'live'));

function Waitlist({ code, name }: { code: string; name: string }) {
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'busy') return;
    const bad = checkWaitlist(code, email);
    setProblem(bad ?? '');
    if (bad) return;
    setState('busy');
    try {
      const r = await joinWaitlistAction(code, email);
      if (r.ok) return setState('done');
      setProblem(r.problem);
    } catch { setProblem('We couldn’t reach Fade2stage. Check your connection and try again.'); }
    setState('idle');
  };
  if (state === 'done') return <p className="map-joined" role="status">You’re on the {name} waitlist. We’ll email {email.trim()} when it’s live.</p>;
  return (
    <form className="map-wait f" onSubmit={submit} noValidate>
      <label htmlFor="w-email">Your email</label>
      <div><input id="w-email" type="email" autoComplete="email" maxLength={MAX_EMAIL} placeholder="you@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setProblem(''); }} aria-invalid={problem ? true : undefined} aria-describedby={problem ? 'w-err' : undefined} />
        <button className="btn dark" disabled={state === 'busy'}>{state === 'busy' ? 'Joining…' : 'Join Waitlist'}</button></div>
      {problem && <div className="err" id="w-err" role="alert">{problem}</div>}
    </form>
  );
}

export default function IncentivesMap() {
  const [on, setOn] = useState('NV');
  const [picked, setPicked] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const name = STATE_SHAPES.find(([c]) => c === on)![1], status = statusOf(on);
  const pick = (code: string) => { setOn(code); setPicked(true); };

  // On phones the answer is under the map, so bring it into view.
  useEffect(() => {
    if (!picked || !panel.current || window.innerWidth > 960) return;
    panel.current.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [on, picked]);

  return (
    <div className="map-wrap">
      <ul className="map-legend">{LEGEND.map(([s, title, note]) => <li key={s}><i className={`dot ${s}`} aria-hidden="true" /><span><b>{title}</b><small>{note}</small></span></li>)}</ul>
      <div className="map-grid">
        <div className="panel map-box">
          <svg className="us-map" viewBox="-6 6 970 604" role="group" aria-label="Map of the United States. Use the Choose a state list to pick a state with the keyboard.">
            <g aria-hidden="true">
              {SHAPES.map(([code, label, d]) => <path key={code} d={d} className={`us-state ${statusOf(code)}${code === on ? ' on' : ''}`} onClick={() => pick(code)}><title>{label}</title></path>)}
            </g>
            <g className="us-pin" role="button" tabIndex={0} aria-label="Las Vegas, Nevada" transform={`translate(${VEGAS.x} ${VEGAS.y})`} onClick={() => pick('NV')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick('NV'); } }}>
              <circle className="us-glow" r="18" /><circle className="us-hit" r="24" /><circle className="us-dot" r="7" />
              <g className="us-tag"><rect x="16" y="-16" width="112" height="32" rx="8" /><text x="72" y="6" textAnchor="middle">Las Vegas</text></g>
            </g>
          </svg>
        </div>
        <div className="panel map-info" ref={panel}>
          <div className="f"><label htmlFor="map-pick">Choose a state</label>
            <select id="map-pick" value={on} onChange={(e) => pick(e.target.value)}>{STATE_SHAPES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select></div>
          <div aria-live="polite">
            {status === 'live' ? <><h2>Las Vegas, NV</h2><span className="chip">Active — 15% Base + 5% Rural Bonus</span></>
              : status === 'soon' ? <><h2>{name}</h2><span className="chip soon">Coming soon</span></>
              : <><h2>{name}</h2><span className="chip grey">No state incentive</span></>}
            <p>{status === 'live' ? 'Nevada’s rules are built in. The rural bonus is for productions that film most of their days outside Clark County, where Las Vegas is.'
              : status === 'soon' ? `${name} has active film incentives, but Fade2stage isn’t live there yet.` : noneText(on)}</p>
          </div>
          {status === 'live' && <Link href="/signup?state=NV" className="btn pri">Open Nevada Production Account →</Link>}
          {status === 'soon' && <Waitlist key={on} code={on} name={name} />}
        </div>
      </div>
    </div>
  );
}
