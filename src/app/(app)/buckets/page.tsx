'use client';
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
        <div><h1>Department <Term k="bucket">buckets</Term></h1><p className="sub">Allocate your budget. Give every department a clear spending boundary.</p></div>
        {done || <Link className="btn pri" href="/buckets/new">+ Create bucket</Link>}
      </div>
      <FlashBanner view="buckets" />
      <div className="kpis">
        <Kpi l="Production budget" v="$2,400,000" s="Desert Bloom · Nevada" />
        <Kpi l={<><Term k="allocated">Allocated</Term> to buckets</>} v="$2,400,000" s="100% of production budget" />
        <Kpi l="Unallocated" v="$0" s="Move funds between buckets" />
        {S.issued.length
          ? <Kpi l="Department card records" v={c.total} s={`${c.active} active · ${c.pending} pending activation`} />
          : <Kpi l="Active department cards" v={c.active} s={`Across ${n} department buckets`} />}
      </div>
      <div className="sect"><h2>Your buckets <span className="cnt">{n}</span></h2><span className="lbl">PRODUCTION TO DATE · USD</span></div>
      <div className="buckets">
        {S.buckets.map(b => {
          const p = pct(b.spent, b.alloc), pc = pendingCards(S, b.id), isNew = b.isNew;
          return (
            <div key={b.id} className={'panel bk' + (isNew ? ' new' : '')}>
              <div className="t">{b.name}{isNew ? (pc ? <span className="chip vio">Pending card</span> : <span className="chip vio">New</span>) : <span className="chip">Active</span>}</div>
              <div className="big">{usd(b.alloc - b.spent)}</div>
              <div className="of">available of {usd(b.alloc)} allocated</div>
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
            <p>Split out a new department or budget line.<br />Reallocate funds without changing your total.</p>
            <Link className="btn pri" href="/buckets/new" style={{ alignSelf: 'flex-start' }}>+ Create bucket</Link>
          </div>
        )}
      </div>
      <div className="note" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div><b style={{ fontSize: 13, marginBottom: 4 }}>Your budget stays in control</b><p style={{ margin: 0 }}>Department cards draw from their bucket. Nevada compliance checks still apply to every purchase.</p></div>
        <span style={{ fontSize: 12, color: 'var(--vio)' }}>Allocated budgets cannot exceed $2,400,000</span>
      </div>
      <Foot l="ILLUSTRATIVE WORKSPACE · SAMPLE PRODUCTION DATA" r="All amounts in USD · Nevada film tax credit program" />
    </>
  );
}
