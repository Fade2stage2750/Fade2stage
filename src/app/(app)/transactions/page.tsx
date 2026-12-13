'use client';
import Term from '@/components/Term';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore, totals } from '@/components/Store';
import { Foot, Kpi, TagChip, txHref } from '@/components/ui';
import { RcChip } from '@/components/Receipt';
import { TX } from '@/lib/data';
import { check } from '@/lib/rules';
import { usd } from '@/lib/format';

export default function Transactions() {
  const { S, update } = useStore();
  const router = useRouter();
  const t = totals(S), q = S.exc.queued, f = S.txf;
  const all = TX.map(x => ({ x, r: check(x) }));
  const has = (id: string) => !!S.rc[id];
  const rows = all.filter(o => f === 'all' || (f === 'review' && o.r.tag === 'REVIEW') || (f === 'nq' && o.r.tag === 'NQ') || (f === 'rc' && !has(o.x.id)));
  const nr = all.filter(o => o.r.tag === 'REVIEW').length, nn = all.filter(o => o.r.tag === 'NQ').length, nm = TX.filter(x => !has(x.id)).length;
  const filters: [typeof f, string][] = [['all', `All purchases · ${TX.length}`], ['review', `Needs review · ${nr}`], ['nq', `Not qualified · ${nn}`], ['rc', `Missing receipt · ${nm}`]];
  return (
    <>
      <h1>Transactions</h1>
      <p className="sub">Card-captured purchases, checked against the Nevada schedule at purchase. Attach a receipt to each one; only exceptions need more.</p>
      <div className="kpis">
        <Kpi l="Total production spend" v={usd(t.spent)} s="All spending · production to date" />
        <Kpi l="Exceptions to review" v="$77,070" s="12 expenses · eligibility unconfirmed" />
        <Kpi l="Receipts missing" v={nm} s={`of ${TX.length} recent purchases`} />
        <Kpi l="Queued for review" v={q ? 1 : 0} s="Exceptions queued · not approved" />
      </div>
      <div className="panel">
        <div className="ph"><h2>Recent transactions</h2><span className="lbl">DESERT BLOOM · USD</span></div>
        <div className="filters" style={{ flexWrap: 'wrap' }}>
          {filters.map(([k, label]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => update(s => { s.txf = k; })}>{label}</button>)}
        </div>
        <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 14px' }}>Open any purchase to attach its receipt and see which Nevada rules it passed. {q ? 'The Desert Light Rentals exception is queued for review.' : 'Desert Light Rentals needs a receipt so a reviewer can assess it.'}</p>
        <div className="scroll"><table className="stack"><thead><tr><th>MERCHANT / DATE</th><th>DEPARTMENT / <Term k="budget-line">BUDGET LINE</Term></th><th className="num">AMOUNT</th><th><Term k="tag">NEVADA TAG</Term></th><th className="num"><Term k="credit">EST. CREDIT</Term></th><th><Term k="receipt">RECEIPT</Term></th><th>REVIEW STATUS</th></tr></thead><tbody>
          {rows.length ? rows.map(({ x, r }) => {
            const st = x.exc ? (q ? ['Queued for review', 'var(--vio)'] : ['Action needed', 'var(--warn)']) : r.tag === 'NQ' ? ['Not required · NQ', 'var(--muted)'] : ['Not required', 'var(--muted)'];
            return (
              <tr key={x.id} className={'click' + (x.exc ? ' sel' : '')} onClick={e => { if (!(e.target as HTMLElement).closest('a')) router.push(txHref(x)); }}>
                <td><Link href={txHref(x)}>{x.m} →</Link><small>{x.when} · {x.who} · •• {x.last}</small></td>
                <td style={{ color: 'var(--muted)' }}>{x.dept}<small>{r.a!.code} {r.a!.d}</small></td>
                <td className="num">{usd(x.amt, 2)}</td>
                <td>{x.exc && q ? <span className="chip vio">Queued</span> : <TagChip r={r} />}</td>
                <td className="num">{r.tag === 'QE' ? usd(r.credit, 2) : '—'}</td>
                <td><RcChip x={x} /></td>
                <td style={{ color: st[1], fontWeight: x.exc ? 500 : 400 }}>{st[0]}</td>
              </tr>
            );
          }) : <tr><td colSpan={7} style={{ color: 'var(--muted)', padding: '24px 12px' }}>No purchases in this view.</td></tr>}
        </tbody></table></div>
        <div className="legend">NEVADA TAGS <span className="chip">QE · 15%</span><span className="chip warn">Needs review</span><span className="chip grey">NQ · 0%</span></div>
        <p style={{ fontSize: 11, color: 'var(--muted)', margin: 0 }}>QE = Nevada qualified expense from a Nevada business. NQ purchases still go through; they just earn no credit. Rule checks are not a final tax-eligibility decision.</p>
      </div>
      <div className="three" style={{ marginTop: 24 }}>
        {[['01  Capture the purchase', 'Card activity supplies merchant and amount; card setup adds the production, department and Nevada budget line.'],
          ['02  Attach the receipt', 'The cardholder uploads a photo or PDF. It becomes the evidence for that purchase.'],
          ['03  Review only exceptions', 'A reviewer assesses what the rules can’t settle, like whether the vendor is a Nevada business. Submission is not tax approval.']].map(s => (
          <div className="note" key={s[0]}><b style={{ fontSize: 13, whiteSpace: 'pre-wrap' }}>{s[0]}</b><p style={{ margin: 0 }}>{s[1]}</p></div>
        ))}
      </div>
      <Foot l="INTERACTIVE SAMPLE · SIMULATED CARD DATA · RULES FROM NEVADA SCHEDULE REV. 2021" />
    </>
  );
}
