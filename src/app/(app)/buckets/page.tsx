'use client';
import { PRODUCTION } from '@/lib/production';
import Term from '@/components/Term';
import Link from 'next/link';
import { useStore, cardCounts, pendingCards, ncDefault } from '@/components/Store';
import { FlashBanner, Foot, Kpi, useDone } from '@/components/ui';
import { pct, usd } from '@/lib/format';

export default function Buckets() {
  const { S, update } = useStore();
  const c = cardCounts(S), n = S.buckets.length, done = useDone('buckets');
  return (
    <>
      <div className="head">
        <div><h1>Department <Term k="bucket">budgets</Term></h1><p className="sub">Split the production’s money between departments. Each one can only spend its share.</p></div>
        {done || <Link className="btn pri" href="/buckets/new">+ Create budget</Link>}
      </div>
      <FlashBanner view="buckets" />
      <div className="panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', padding: '16px 20px', margin: '16px 0 20px' }}>
        <div>
          <b style={{ display: 'block', fontSize: 15, marginBottom: 4 }}>Already have a budget? Upload it.</b>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13 }}>Fade2stage sorts every line into department budgets for you. For example, a budget exported from Movie Magic Budgeting (.csv, .xlsx or .xml).</p>
        </div>
        <Link className="btn pri" href="/buckets/import">⤒ Upload your budget</Link>
      </div>
      <div className="kpis">
        <Kpi l="Production budget" v="$2,400,000" s={`${PRODUCTION.name} · ${PRODUCTION.state}`} />
        <Kpi l={<><Term k="allocated">Shared out</Term> to departments</>} v="$2,400,000" s="100% of production budget" />
        <Kpi l="Not shared out yet" v="$0" s="Move money between departments" />
        {S.issued.length
          ? <Kpi l="Department card records" v={c.total} s={`${c.active} active · ${c.pending} not active yet`} />
          : <Kpi l="Active department cards" v={c.active} s={`Across ${n} departments`} />}
      </div>
      <div className="sect"><h2>Your budgets <span className="cnt">{n}</span></h2><span className="lbl">PRODUCTION TO DATE · USD</span></div>
      <div className="buckets">
        {S.buckets.map(b => {
          const p = pct(b.spent, b.alloc), pc = pendingCards(S, b.id), isNew = b.isNew;
          return (
            <div key={b.id} className={'panel bk' + (isNew ? ' new' : '')}>
              <div className="t">{b.name}{isNew ? (pc ? <span className="chip vio">Pending card</span> : <span className="chip vio">New</span>) : <span className="chip">Active</span>}</div>
              <div className="big">{usd(b.alloc - b.spent)}</div>
              <div className="of">left of a {usd(b.alloc)} budget</div>
              <div className="bar"><i style={{ width: p + '%' }} /></div>
              <div className="row"><span>{usd(b.spent)} spent</span><span className="m">{p}% used</span></div>
              <div className="row" style={{ marginTop: 16 }}>
                <span className="m">{isNew ? (pc ? `${pc} pending card` : '0 cards assigned') : `${b.cards + pc} active cards`}</span>
                {isNew
                  ? (pc ? <Link href="/cards">View card →</Link> : <Link href="/cards/new" onClick={() => update(s => { s.nc = ncDefault(s, b.id); })}>Issue card →</Link>)
                  : <span style={{ color: 'var(--vio)' }}>Spending cap on</span>}
              </div>
            </div>
          );
        })}
        {n < 6 && (
          <div className="panel bk cta">
            <b>A place for every production cost.</b>
            <p>Add a budget for another department.<br />Move money around without changing your total.</p>
            <Link className="btn pri" href="/buckets/new" style={{ alignSelf: 'flex-start' }}>+ Create budget</Link>
          </div>
        )}
      </div>
      <div className="note" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div><b style={{ fontSize: 13, marginBottom: 4 }}>Your budget stays in control</b><p style={{ margin: 0 }}>Each card spends from its department’s budget. the state’s incentive rules still check every purchase.</p></div>
        <span style={{ fontSize: 13, color: 'var(--vio)' }}>Department budgets can’t add up to more than $2,400,000</span>
      </div>
      <Foot l="ILLUSTRATIVE WORKSPACE · SAMPLE PRODUCTION DATA" r={`All amounts in USD · ${PRODUCTION.program}`} />
    </>
  );
}
