'use client';
import Link from 'next/link';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useStore, type Exception } from '@/components/Store';
import { Foot, KV, RulesPanel, detailRows } from '@/components/ui';
import { RcBox, RcChip, RcPanel } from '@/components/Receipt';
import { TX, type Tx } from '@/lib/data';
import { check } from '@/lib/rules';
import { usd } from '@/lib/format';

export default function TransactionPage() {
  const { id } = useParams<{ id: string }>();
  const { S } = useStore();
  const x = TX.find(t => t.id === id);
  if (!x) notFound();
  if (x.exc) return S.exc.queued ? <ExceptionQueued x={x} /> : <ExceptionView x={x} />;
  return <TxDetail x={x} />;
}

function TxDetail({ x }: { x: Tx }) {
  const r = check(x);
  const head = r.tag === 'QE'
    ? ['', 'Qualified expense · QE at 15%', `Estimated credit ${usd(r.credit, 2)}. Every rule for ${r.a!.code} ${r.a!.d} passed.`]
    : r.tag === 'NQ' ? ['bad', 'Not qualified · NQ at 0%', 'The purchase went through, but it earns no Nevada credit. ' + (r.ch.find(c => c.s === 'fail')?.d || '')]
      : ['warn', 'Needs review', ''];
  return (
    <>
      <Link className="back" href="/transactions">← Transactions</Link>
      <h1>{x.m}</h1>
      <p className="sub">{usd(x.amt, 2)} · {x.when} · Desert Bloom · card-captured sample</p>
      <div className={'banner ' + (head[0] === 'bad' ? '' : head[0])} style={head[0] === 'bad' ? { background: 'var(--bad-bg)', color: 'var(--bad)' } : undefined}><div><b>{head[1]}</b><p>{head[2]}</p></div></div>
      <div className="two">
        <div>
          <div className="panel"><h2 style={{ marginBottom: 12 }}>Captured purchase details</h2><KV rows={detailRows(x, r, [['Nevada tag', r.tag === 'QE' ? 'QE · 15%' : 'NQ · 0%'], ['Estimated credit', r.tag === 'QE' ? usd(r.credit, 2) : '$0.00']])} /></div>
          <RcPanel x={x} />
        </div>
        <div><RulesPanel r={r} /></div>
      </div>
      <Foot l="INTERACTIVE SAMPLE · SIMULATED CARD CAPTURE AND RULE CHECKS" />
    </>
  );
}

const SAMPLE_NOTE = 'Vendor says the lighting package came from its own Las Vegas inventory.';
const KNOWN: [keyof Exception, string][] = [['loc', 'Has a physical location in Nevada'], ['fte', 'Has at least one full-time equivalent employee in Nevada'], ['reg', 'Is registered to transact business in Nevada']];

function ExceptionView({ x }: { x: Tx }) {
  const { S, update } = useStore();
  const router = useRouter();
  const e = S.exc, r = check(x), ok = !!S.rc[x.id], pot = x.amt * 0.15;
  const setExc = (k: keyof Exception, v: boolean | string) => update(s => {
    (s.exc as Record<string, unknown>)[k] = v;
    if (k === 'pt' && v === 'no') s.exc.dealer = false;
    s.exc.nv = s.exc.loc && s.exc.fte && s.exc.reg;
  });
  const applySample = () => update(s => { s.rc[x.id] = { name: 'desert-light-rentals-receipt.jpg', sample: true, at: 'just now' }; Object.assign(s.exc, { pt: 'no', dealer: false, note: SAMPLE_NOTE }); });
  const send = () => { if (!S.rc[x.id]) return; update(s => { s.exc.queued = true; }); router.push('/transactions/' + x.id); };
  return (
    <>
      <Link className="back" href="/transactions">← Transactions</Link>
      <h1>{x.m}</h1>
      <p className="sub">{usd(x.amt, 2)} · {x.when} · Desert Bloom · card-captured sample</p>
      <div className="banner warn"><div><b>1 exception · attach the receipt so a reviewer can assess this vendor</b><p style={{ fontSize: 11 }}>{r.a!.code} {r.a!.d} earns 15% only if the vendor is a Nevada business (NRS 360.7583). Fade2stage doesn’t verify vendors yet, so a reviewer decides from the receipt and anything you know.</p></div></div>
      <div className="two">
        <div>
          <div className="panel"><h2 style={{ marginBottom: 12 }}>Captured purchase details</h2><KV rows={detailRows(x, r, [['Review status', 'Action needed'], ['If approved', 'QE · 15% = ' + usd(pot, 2) + ' est. credit']])} /></div>
          <div className="panel" id="resolve">
            <h2 style={{ marginBottom: 16 }}>Resolve the exception</h2>
            <div className="box" style={{ padding: 18, marginBottom: 14 }}>
              <div className="ph" style={{ marginBottom: 12 }}><b style={{ color: 'var(--ink)', fontSize: 13, fontWeight: 600 }}>1. Attach the receipt <span style={{ color: 'var(--bad)' }}>*</span></b><RcChip x={x} /></div>
              <RcBox x={x} />
            </div>
            <div className="box" style={{ padding: 18, marginBottom: 14 }}>
              <b style={{ color: 'var(--ink)', fontSize: 13, fontWeight: 600 }}>2. What do you know about the vendor? <span style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</span></b>
              <p style={{ margin: '6px 0 4px' }}>A Nevada business needs all three. Tick only what you know; the reviewer checks the rest.</p>
              {KNOWN.map(([k, label]) => (
                <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, color: 'var(--ink)', cursor: 'pointer', marginTop: 8 }}>
                  <input type="checkbox" checked={!!e[k]} onChange={ev => setExc(k, ev.target.checked)} style={{ width: 18, height: 18, marginTop: 2, flex: 'none' }} />{label}
                </label>
              ))}
              <p style={{ margin: '14px 0 6px' }}>Did the vendor get this equipment from outside Nevada to rent to you? A pass-through qualifies only if the vendor regularly deals in it.</p>
              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13, color: 'var(--ink)' }}>
                {[['no', 'No, their own Nevada stock'], ['yes', 'Yes, from out of state'], ['unsure', 'Not sure']].map(([v, label]) => (
                  <label key={v} style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer', minHeight: 32 }}>
                    <input type="radio" name="pt" value={v} checked={e.pt === v} onChange={() => setExc('pt', v)} style={{ width: 18, height: 18 }} />{label}
                  </label>
                ))}
              </div>
              {e.pt === 'yes' && (
                <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, color: 'var(--ink)', cursor: 'pointer', marginTop: 12 }}>
                  <input type="checkbox" checked={e.dealer} onChange={ev => setExc('dealer', ev.target.checked)} style={{ width: 18, height: 18, marginTop: 2 }} />Desert Light Rentals regularly rents lighting equipment of this kind.
                </label>
              )}
            </div>
            <div className="f" style={{ marginBottom: 12 }}><label htmlFor="xc" className="lbl" style={{ fontWeight: 400 }}>Notes for the reviewer (optional)</label><textarea id="xc" placeholder="Anything the receipt doesn’t show…" value={e.note} onChange={ev => update(s => { s.exc.note = ev.target.value; })} /></div>
            <button className="btn" onClick={applySample}>Use sample receipt</button>
            <p style={{ fontSize: 11, color: 'var(--muted)', margin: '12px 0' }}>The original purchase data and rule results stay with the review.</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><Link className="btn" href="/transactions">Back to transactions</Link><button className="btn pri" onClick={send} disabled={!ok}>Send exception for review</button></div>
            {!ok && <p style={{ fontSize: 11, color: 'var(--warn)', margin: '10px 0 0' }}>Attach the receipt to send.</p>}
          </div>
        </div>
        <div>
          <RulesPanel r={r} />
          <div className="note"><b style={{ fontSize: 17 }}>One exception. One review packet.</b><p>Automatically included: merchant, amount, purchase time, card context, budget line and every rule result.</p><p>You add the receipt. A reviewer judges the Nevada business question from it until vendor verification arrives in a later version.</p></div>
        </div>
      </div>
      <Foot l="INTERACTIVE SAMPLE · SIMULATED CARD CAPTURE, RULE CHECKS AND REVIEW" />
    </>
  );
}

function ExceptionQueued({ x }: { x: Tx }) {
  const { S } = useStore();
  const e = S.exc, pot = x.amt * 0.15;
  const kn = KNOWN.filter(([k]) => e[k]).map(([, l]) => l.replace(/^(Has|Is) /, '')).join('; ');
  const rows: [string, string][] = [
    ['Merchant', x.m], ['Amount', usd(x.amt, 2)], ['Cardholder', `${x.who} · •• ${x.last}`], ['Budget line', 'Grip & lighting / 2800-18 Electric Package'],
    ['Receipt', S.rc[x.id]?.name || '—'], ['Known about the vendor', kn || 'Nothing given · reviewer to assess'],
    ['Pass-through', e.pt === 'yes' ? (e.dealer ? 'Yes · vendor regularly deals in this property' : 'Yes · regular dealing not confirmed') : e.pt === 'no' ? 'No · vendor’s own Nevada stock' : e.pt === 'unsure' ? 'Not sure' : 'Not answered'],
    ['Notes', e.note || '—'], ['Review status', 'Queued for review'], ['If approved', 'QE · 15% = ' + usd(pot, 2)], ['Tax eligibility', 'Unconfirmed'],
  ];
  return (
    <>
      <h1>Exception sent for review</h1>
      <p className="sub">Desert Light Rentals · $2,340.00 · Grip &amp; lighting · 2800-18 Electric Package</p>
      <div className="banner vio"><div><b>Purchase captured. Receipt attached. Exception queued.</b><p>The review packet holds the purchase data, the receipt, every Nevada rule result and your notes. This is not tax approval.</p></div></div>
      <div className="two">
        <div>
          <div className="panel">
            <h2 style={{ marginBottom: 12 }}>Exception review record</h2>
            {rows.map(([k, v]) => <div className="kv" key={k}><span>{k}</span><b style={{ maxWidth: '60%', overflowWrap: 'anywhere' }}>{v}</b></div>)}
            <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}><Link className="btn pri" href="/transactions">Back to transactions</Link><Link className="btn" href="/tax">View Nevada rules</Link></div>
          </div>
          <div className="panel">
            <h2>What’s complete—and what isn’t</h2>
            {[['', 'COMPLETE', 'Purchase data captured', 'Merchant, amount, time and card details are in the record.'], ['', 'COMPLETE', 'Receipt attached', 'The receipt and your notes are included for review.'], ['warn', 'PENDING', 'Nevada business assessment', 'A reviewer decides from the receipt whether the vendor meets NRS 360.7583.']].map(s => (
              <div className="step" key={s[2]}><span className={'chip ' + s[0]} style={{ fontSize: 9, padding: 6 }}>{s[1]}</span><div><b>{s[2]}</b><p>{s[3]}</p></div></div>
            ))}
          </div>
        </div>
        <div>
          <RcPanel x={x} />
          <div className="note warn"><b style={{ fontSize: 17 }}>Queued is not approved.</b><p>The $2,340.00 purchase stays in needs-review spend until a reviewer confirms it. Only then does it count toward the 15% estimate.</p></div>
          <div className="panel">
            <h2 style={{ fontSize: 15, marginBottom: 10 }}>Review workflow updated</h2>
            <div className="kv"><span>Purchase data</span><b>Captured</b></div>
            <div className="kv"><span>Queued for review</span><b>1 expense</b></div>
            <div className="kv"><span>Pass-through purchases</span><b>{e.pt === 'yes' ? '1 · counts toward 50% limit' : '0'}</b></div>
            <div className="kv"><span>Expenses needing assessment</span><b>12 expenses</b></div>
          </div>
        </div>
      </div>
      <Foot l="INTERACTIVE SAMPLE · SIMULATED CARD DATA AND REVIEW · NO LIVE SUBMISSION" />
    </>
  );
}
