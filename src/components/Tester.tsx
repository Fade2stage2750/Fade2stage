'use client';
// "Test a purchase": describe any card purchase, or paste one from Stripe, and see the tag the Nevada rules give it.
import { useStore } from './Store';
import { RuleCards } from './ui';
import { ACC, SECT, bySection, check, isExp, isLabor, tagTxt } from '@/lib/rules';
import { TTP, presetForm, ttFresh, ttX, type TesterForm } from '@/lib/tester';
import { STS, readStripeText } from '@/lib/stripe';
import { usd } from '@/lib/format';

const GROUPS = bySection();

function StripePaste() {
  const { S, update } = useStore();
  const t = S.tt;
  const apply = (txt: string) => update(s => {
    s.st = txt; s.stOpen = true;
    const r = readStripeText(txt);
    if (r.err !== undefined) { s.stErr = r.err; return; }
    s.stErr = '';
    s.tt = { ...r.form, src: { id: r.id, kind: r.kind, rows: r.rows, notes: r.notes } };
  });
  return (
    <>
      <details className="stbox" open={S.stOpen} onToggle={e => { const open = (e.target as HTMLDetailsElement).open; if (open !== S.stOpen) update(s => { s.stOpen = open; }); }}>
        <summary>Or paste a Stripe purchase</summary>
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '10px 0' }}>From your Stripe sandbox, paste an Issuing authorization, transaction or webhook event. Fade2stage reads what Stripe sends and fills the form. Nothing is sent anywhere.</p>
        <div className="filters" style={{ flexWrap: 'wrap', marginBottom: 10 }}>
          <span className="lbl" style={{ alignSelf: 'center', marginRight: 4 }}>SAMPLES</span>
          {STS.map(([id, label, payload]) => <button key={id} onClick={() => apply(JSON.stringify(payload, null, 2))}>{label}</button>)}
        </div>
        <div className="f">
          <label htmlFor="st-json">Stripe JSON</label>
          <textarea id="st-json" rows={6} spellCheck={false} style={{ fontFamily: 'ui-monospace,Consolas,monospace', fontSize: 13 }}
            placeholder='{"object": "issuing.authorization", "merchant_data": { ... }, ... }'
            value={S.st} onChange={e => update(s => { s.st = e.target.value; })} />
          {S.stErr && <div className="err" role="alert" style={{ color: 'var(--bad)', fontSize: 13, marginTop: 6 }}>{S.stErr}</div>}
        </div>
        <button className="btn pri" onClick={() => apply(S.st)}>Read Stripe purchase</button>
      </details>
      {t.src && (
        <div className="stsrc">
          <div className="lbl" style={{ marginBottom: 8 }}>FROM STRIPE · {t.src.kind} {t.src.id}</div>
          <table><tbody>{t.src.rows.map(r => (
            <tr key={r[0]}>
              <td style={{ whiteSpace: 'nowrap', color: 'var(--muted)', paddingRight: 14 }}>
                {r[2] === 'ok' ? <span style={{ color: 'var(--ok)' }}>✓</span> : r[2] === 'miss' ? <span style={{ color: 'var(--warn)' }}>!</span> : <span style={{ color: 'var(--faint)' }}>·</span>} {r[0]}
              </td>
              <td><b style={{ fontWeight: 600 }}>{r[1]}</b>{r[3] && <small style={{ display: 'block', color: 'var(--muted)' }}>{r[3]}</small>}</td>
            </tr>
          ))}</tbody></table>
          {t.src.notes.map(n => <p key={n} style={{ fontSize: 13, margin: '8px 0 0' }}>{n}</p>)}
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '8px 0 0' }}>Edit anything in the form below to try a different answer.</p>
        </div>
      )}
    </>
  );
}

export default function Tester() {
  const { S, update } = useStore();
  const t = S.tt, a = ACC[t.acct], r = check(ttX(t)), c = a ? a.c : '';
  const why = r.ch.find(x => x.s === 'fail') || r.ch.find(x => x.s === 'warn');
  const big = r.tag === 'QE' ? ['Counts · 15%', 'var(--ok)', 'var(--ok-bg)'] : r.tag === 'NQ' ? ['Doesn’t count', 'var(--bad)', 'var(--bad-bg)'] : ['Needs review', 'var(--warn)', 'var(--warn-bg)'];

  const set = <K extends keyof TesterForm>(k: K, v: TesterForm[K]) => update(s => {
    const T = s.tt;
    T[k] = (k === 'amt' ? String(v).replace(/[^0-9.]/g, '') : v) as TesterForm[K];
    if (k === 'acct') Object.assign(T, { agency: false, resident: '', miles: false, pt: 'no', dealer: false });
    if (k === 'pt' && v === 'no') T.dealer = false;
    T.preset = '';
  });
  const sel = (k: 'nv' | 'resident' | 'pt', opts: [string, string][]) => (
    <select id={'tt-' + k} value={t[k]} onChange={e => set(k, e.target.value as never)}>
      {opts.map(o => <option key={o[0]} value={o[0]}>{o[1]}</option>)}
    </select>
  );

  return (
    <div className="panel" id="tester" style={{ marginBottom: 24 }}>
      <div className="ph">
        <div><h2>Test a purchase</h2><p>Describe any card purchase and see whether it counts for the credit, and why. Uses the same checks as real purchases.</p></div>
        <button className="btn" onClick={() => update(s => { s.tt = ttFresh(); })}>Clear</button>
      </div>
      <div className="lbl" style={{ marginBottom: 8 }}>TRY A SCENARIO</div>
      <div className="filters" style={{ flexWrap: 'wrap', marginBottom: 18 }}>
        {TTP.map(([id, label]) => <button key={id} className={t.preset === id ? 'on' : ''} onClick={() => update(s => { s.tt = presetForm(id); s.triedTester = true; })}>{label}</button>)}
      </div>
      <StripePaste />
      <div className="two" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
        <div>
          <div className="g2">
            <div className="f"><label htmlFor="tt-m">Seller</label><input id="tt-m" value={t.m} onChange={e => set('m', e.target.value)} autoComplete="off" /></div>
            <div className="f"><label htmlFor="tt-amt">Amount</label><div className="money"><input id="tt-amt" inputMode="decimal" value={t.amt} onChange={e => set('amt', e.target.value)} /></div></div>
          </div>
          <div className="f">
            <label htmlFor="tt-acct">Budget code</label>
            <select id="tt-acct" value={a ? t.acct : ''} onChange={e => set('acct', e.target.value)}>
              {!a && <option value="">Pick a budget code</option>}
              {Object.keys(GROUPS).map(k => (
                <optgroup key={k} label={`${k} ${SECT[k] || ''}`}>
                  {GROUPS[k].map(x => <option key={x.code} value={x.code}>{x.code} {x.d} · {x.q ? (isLabor(x) ? 'labor' : 'QE or NQ') : 'NQ'}</option>)}
                </optgroup>
              ))}
            </select>
            <div className="h">{a ? `${a.sec} · ${tagTxt(a)}${c ? ' · ' + c : ''}` : ''}</div>
          </div>
          <div className="g2">
            <div className="f"><label htmlFor="tt-nv">Is the vendor a Nevada business?</label>{sel('nv', [['yes', 'Yes: location, employee and registration'], ['no', 'No: fails NRS 360.7583'], ['unknown', 'Not known yet']])}</div>
            <div className="f"><label htmlFor="tt-place">Vendor location</label><input id="tt-place" value={t.place} onChange={e => set('place', e.target.value)} autoComplete="off" /></div>
          </div>
          {/travel agency|insurance agency/i.test(c) && <label className="tick"><input type="checkbox" checked={t.agency} onChange={e => set('agency', e.target.checked)} />Bought through a Nevada {/travel/i.test(c) ? 'travel' : 'insurance'} agency</label>}
          {/residents only/i.test(c) && <div className="f"><label htmlFor="tt-resident">Paid to a Nevada resident?</label>{sel('resident', [['', 'Not known'], ['yes', 'Yes, Nevada resident'], ['no', 'No, not a Nevada resident']])}</div>}
          {/portion driven/i.test(c) && <label className="tick"><input type="checkbox" checked={t.miles} onChange={e => set('miles', e.target.checked)} />Only the miles driven in Nevada are claimed</label>}
          {a && a.q && isExp(a) && <>
            <div className="f"><label htmlFor="tt-pt">Did the vendor bring the property in from out of state?</label>{sel('pt', [['no', 'No'], ['yes', 'Yes, pass-through']])}</div>
            {t.pt === 'yes' && <label className="tick"><input type="checkbox" checked={t.dealer} onChange={e => set('dealer', e.target.checked)} />The vendor regularly deals in this kind of property</label>}
          </>}
        </div>
        <div>
          <div style={{ border: 'var(--rule)', padding: 20, background: big[2], marginBottom: 14 }} aria-live="polite">
            <div className="lbl">RESULT</div>
            <b style={{ display: 'block', fontSize: 30, fontFamily: 'var(--mono)', letterSpacing: '-.04em', fontWeight: 500, color: big[1], margin: '4px 0' }}>{big[0]}{r.tag !== 'REVIEW' && <span className="code" style={{ fontSize: 16 }}> {r.tag}</span>}</b>
            <div style={{ fontSize: 13 }}>{r.tag === 'QE' ? <>Estimated credit <b>{usd(r.credit, 2)}</b> on {usd(+t.amt || 0, 2)}</> : r.tag === 'NQ' ? `No credit on ${usd(+t.amt || 0, 2)}` : 'No credit until a reviewer resolves it'}</div>
            <p style={{ fontSize: 13, margin: '10px 0 0', color: 'var(--ink)' }}><b style={{ fontWeight: 600 }}>Why:</b> {why ? why.d : 'every rule for this budget code passed.'}</p>
          </div>
          <RuleCards r={r} />
        </div>
      </div>
      <p style={{ fontSize: 13, color: 'var(--muted)', margin: '6px 0 0' }}>Results follow the Nevada schedule (Rev. 2021) and NRS 360.7583 as written into this prototype. Not legal or tax advice; Film Nevada’s decision is final.</p>
    </div>
  );
}
