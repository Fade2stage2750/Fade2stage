'use client';
import { PRODUCTION } from '@/lib/production';
import Term from '@/components/Term';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore, totals, cardCounts, pendingCards } from '@/components/Store';
import { Foot, Kpi, TagChip, txHref } from '@/components/ui';
import { TX } from '@/lib/data';
import { check } from '@/lib/rules';
import { pct, usd } from '@/lib/format';

export default function Overview() {
  const { S, toast } = useStore();
  const router = useRouter();
  const t = totals(S), c = cardCounts(S), queued = S.exc.queued;
  const missing = TX.filter(x => !S.rc[x.id]).length;
  return (
    <>
      <div className="head">
        <div>
          <h1>Production overview</h1>
          <p className="sub"><b style={{ color: 'var(--ink)', fontWeight: 500 }}>Desert Bloom</b> &nbsp;· {PRODUCTION.city}, {PRODUCTION.code} · Shoot day 18 of 30 &nbsp;<span className="chip">In production</span></p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn" onClick={() => toast('Exports aren’t connected in this prototype')}>⤓ Export report</button>
          <Link className="btn pri" href="/cards/new">+ Issue card</Link>
        </div>
      </div>
      <div className="kpis">
        <Kpi l="Production budget" v="$2,400,000" s="Approved production budget" />
        <Kpi l="Total spent" v={usd(t.spent)} s={pct(t.spent, 2400000) + '% of production budget'} />
        <Kpi l="Available budget" v={usd(t.avail)} s={pct(t.avail, 2400000) + '% remaining to spend'} />
        <Kpi l={<Term k="eligible">Spending that may count</Term>} v="$1,168,895" s="91% of spend · subject to review" hl />
      </div>
      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="ph">
          <div><h2>Your <Term k="credit">tax-credit</Term> outlook</h2><p style={{ fontSize: 13 }}>Approved amount and estimated credit based on spending to date.</p></div>
          <Link className="chip vio" href="/tax">{PRODUCTION.code} RULES · REV. 2021</Link>
        </div>
        <div className="tax">
          <div><small><Term k="cap">Approved tax-credit amount</Term></small><b>$360,000</b><span>Sample approved cap—not a payment.</span></div>
          <div className="hl"><small>Estimated credit from spend</small><b>$175,334.25</b><span>Based on $1,168,895 of spending that may count.</span></div>
          <div><small>Remaining approval capacity</small><b>$184,665.75</b><span>Amount below the cap—not guaranteed credit.</span></div>
        </div>
        <div className="row"><span style={{ color: 'var(--vio)' }}>48.7% of the sample approval cap</span><span className="m">Estimate is capped at $360,000</span></div>
        <div className="bar dk" style={{ margin: '8px 0 18px', height: 6 }}><i style={{ width: '48.7%', background: '#8b78d8' }} /></div>
        <div className="box">
          Calculation: $1,168,895 of spending that may count × {PRODUCTION.rate}% {PRODUCTION.state} rate for purchases that count (QE) = $175,334.25 estimated credit.<br />
          <span style={{ fontSize: 11 }}>Rate from the Nevada Schedule of Qualified Expenditures (Rev. 2021). Card purchases only: labor rules aren’t covered yet. The +5% rural county bonus isn’t met so far. The $360,000 approval is sample data. Flagged and NQ spend are excluded; final credit is subject to review. <Link href="/tax">See the rules →</Link></span>
        </div>
      </div>
      <div className="two wide" style={{ marginBottom: 24 }}>
        <div className="panel">
          <div className="ph"><div><h2>Department <Term k="bucket">budgets</Term></h2><p>Keep every department within its budget.</p></div><Link href="/buckets" style={{ fontSize: 12 }}>Department budgets →</Link></div>
          <div className="scroll"><table className="stack"><thead><tr><th>DEPARTMENT</th><th>SPENT / BUDGET</th><th>BUDGET USED</th><th>CARDS</th></tr></thead><tbody>
            {S.buckets.map(b => {
              const p = pct(b.spent, b.alloc);
              return (
                <tr key={b.id}>
                  <td>{b.name}</td>
                  <td>{usd(b.spent)} <small style={{ display: 'inline' }}>/ {usd(b.alloc)}</small></td>
                  <td><div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><div className="bar" style={{ width: 100 }}><i style={{ width: p + '%' }} /></div><small style={{ display: 'inline' }}>{Math.round(p)}%</small></div></td>
                  <td>{b.cards + pendingCards(S, b.id)}</td>
                </tr>
              );
            })}
          </tbody></table></div>
          <div className="box" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}><span>{c.total} cards across {S.buckets.length} departments</span><Link href="/cards">View department cards →</Link></div>
        </div>
        <div className="panel">
          <div className="ph"><div><h2>Tax credit rules</h2><p style={{ marginTop: 8 }}>Checked when each purchase happens</p></div><span className="chip vio">{PRODUCTION.state.toUpperCase()}</span></div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}><b style={{ fontSize: 38, fontWeight: 600 }}>91%</b><span style={{ color: 'var(--ok)', fontSize: 13 }}>May count<small style={{ display: 'block', color: 'var(--muted)', fontSize: 11 }}>of total production spend</small></span></div>
          <div className="stackbar"><i style={{ flex: 91, background: '#3f9a68' }} /><i style={{ flex: 6, background: '#e2b04a' }} /><i style={{ flex: 3, background: '#d9625f' }} /></div>
          {[['Counts', '', '$1,168,895', '91%'], ['Needs review', 'warn', '$77,070', '6%'], ['Doesn’t count', 'bad', '$38,535', '3%']].map(r => (
            <div className="kv" key={r[0]}><span className={'chip ' + r[1]}>{r[0]}</span><b>{r[2]} <small style={{ display: 'inline', color: 'var(--faint)', marginLeft: 12 }}>{r[3]}</small></b></div>
          ))}
          <Link className="note warn" href="/transactions" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, padding: '12px 14px', textDecoration: 'none' }}>
            <span><b style={{ fontSize: 12, margin: 0 }}>12 expenses need a closer look</b><small style={{ fontSize: 11 }}>Resolve flags before preparing your claim.</small></span><span style={{ fontSize: 12 }}>Review →</span>
          </Link>
        </div>
      </div>
      <div className="two wide">
        <div className="panel">
          <div className="ph"><div><h2>Recent purchases</h2><p>Every purchase tagged. Every record connected.</p></div><Link href="/transactions" style={{ fontSize: 12 }}>View all purchases →</Link></div>
          <div className="scroll"><table className="stack"><thead><tr><th>SELLER / DATE</th><th>DEPARTMENT</th><th className="num">AMOUNT</th><th><Term k="tag">COUNTS FOR NEVADA?</Term></th></tr></thead><tbody>
            {[TX[1], TX[0], TX[2], TX[4]].map(x => {
              const r = check(x);
              return (
                <tr key={x.id} className="click" onClick={() => router.push(txHref(x))}>
                  <td>{x.m}<small>{x.when} · •• {x.last}</small></td>
                  <td style={{ color: 'var(--muted)' }}>{x.dept}<small>{r.a!.code} {r.a!.d}</small></td>
                  <td className="num">{usd(x.amt, 2)}</td>
                  <td>{x.exc && queued ? <span className="chip vio">Sent for review</span> : <TagChip r={r} />}</td>
                </tr>
              );
            })}
          </tbody></table></div>
          <p style={{ fontSize: 11, color: 'var(--muted)', margin: '10px 0 0' }}>Tags applied automatically: <b style={{ color: 'var(--ink)', fontWeight: 500 }}>Production / Department / Budget code</b></p>
        </div>
        <div className="panel">
          <h2>Your paper trail for a stronger <Term k="claim">claim</Term></h2>
          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '8px 0 16px' }}>Build your evidence as you shoot—not after wrap.</p>
          <div className="box"><div className="row" style={{ margin: '0 0 8px' }}><b style={{ color: 'var(--ink)', fontWeight: 500 }}>Ready for the state’s check</b><span style={{ color: 'var(--vio)' }}>2 of 4 complete</span></div><div className="bar dk"><i style={{ width: '50%', background: '#8b78d8' }} /></div></div>
          {[['ok', 'Production & department tags', 'Applied to all purchases'], ['ok', 'Vendor records', 'Local vendor details connected'], ['warn', 'Receipt collection', `${5 + missing} receipts still to collect`], ['warn', queued ? 'Unclear purchases · 1 sent for review' : 'Unclear purchases', '12 flagged expenses to resolve']].map(r => (
            <div className="step" style={{ margin: '14px 4px' }} key={r[1]}>
              <span className={'chip ' + r[0]} style={{ borderRadius: '50%', width: 20, height: 20, padding: 0, textAlign: 'center', lineHeight: '20px' }}>{r[0] === 'ok' ? '✓' : '!'}</span>
              <div><b>{r[1]}</b><p>{r[2]}</p></div>
            </div>
          ))}
          <button className="btn" style={{ width: '100%', justifyContent: 'center', background: 'var(--vio-bg)', borderColor: 'var(--vio-bg)', color: 'var(--vio)' }} onClick={() => toast('The checklist isn’t part of this prototype')}>View checklist →</button>
          <p style={{ fontSize: 10, color: 'var(--muted)', margin: '10px 0 0' }}>The state makes the final decision on what counts and how much comes back.</p>
        </div>
      </div>
      <Foot l="ILLUSTRATIVE WORKSPACE · SAMPLE PRODUCTION DATA" r={`All amounts in USD · ${PRODUCTION.program}`} />
    </>
  );
}
