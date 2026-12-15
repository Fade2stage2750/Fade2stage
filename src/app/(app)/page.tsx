'use client';
import { PRODUCTION } from '@/lib/production';
import Term from '@/components/Term';
import Link from 'next/link';
import { useStore, totals } from '@/components/Store';
import { Foot, TagChip, txHref } from '@/components/ui';
import { TX } from '@/lib/data';
import { check } from '@/lib/rules';
import { pct, usd } from '@/lib/format';
import { OLDER, todos } from '@/lib/todos';

const BUDGET = 2400000, CREDIT = 175334.25, MAY_COUNT = 1168895, CAP = 360000;

/** $1,284,500 → $1.28M, $175,334 → $175K: round numbers for the plain-language sentence. */
const short = (n: number) => n >= 1e6 ? '$' + (n / 1e6).toFixed(2).replace(/0$/, '') + 'M' : '$' + Math.round(n / 1000) + 'K';

// Story first: one plain sentence, three numbers, then the details. Expert figures sit in "How is this worked out?".
export default function Overview() {
  const { S, toast } = useStore();
  const t = totals(S), queued = S.exc.queued;
  const list = todos(S), dlr = TX.find(x => x.exc)!;
  const used = pct(t.spent, BUDGET);
  return (
    <>
      <div className="head">
        <div>
          <h1>{PRODUCTION.name}</h1>
          <p className="sub">Feature film · {PRODUCTION.city}, {PRODUCTION.code} · Shoot day 18 of 30 &nbsp;<span className="chip">Filming now</span></p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn" onClick={() => toast('Exports aren’t connected in this prototype')}>⤓ Export report</button>
          <Link className="btn pri" href="/cards/new">+ Give someone a card</Link>
        </div>
      </div>

      <p className="story">
        {PRODUCTION.name} has spent <b>{short(t.spent)}</b> of its <b>{short(BUDGET)}</b> budget, with 12 shoot days to go.
        About <b className="good">{short(CREDIT)}</b> of that may come back from {PRODUCTION.state} as a <Term k="credit">tax credit</Term>.
      </p>

      <div className="top">
        <div className="nums">
          <div className="panel">
            <small>Left to spend</small><b>{usd(t.avail)}</b>
            <div className="bar" style={{ margin: '10px 0 6px' }}><i style={{ width: used + '%' }} /></div>
            <span>{Math.round(used)}% of the budget is spent</span>
          </div>
          <div className="panel hl">
            <small>May come back</small><b>{usd(Math.round(CREDIT))}</b>
            <span>{PRODUCTION.rate}% of the {usd(MAY_COUNT)} spent on purchases that <Term k="eligible">may count</Term></span>
            {queued && <span className="plus">+{usd(dlr.amt * PRODUCTION.rate / 100, 2)} more if {dlr.m} counts. It’s with a reviewer.</span>}
          </div>
        </div>
        <div className="panel todo" id="needs-you">
          <div className="ph"><div><h2>Needs you <span className="count">{list.length}</span></h2><p>{list.length ? 'Start at the top. Each one takes a minute.' : 'You’re all caught up.'}</p></div></div>
          {list.map(d => (
            <Link className="todo-row" href={d.href} key={d.key}>
              <i className={'dot ' + d.tone} />
              <span><b>{d.text}</b><small>{d.why}</small></span>
              <em>{d.btn} →</em>
            </Link>
          ))}
          {!list.length && <p className="done-all">✓ Nothing is waiting on you right now.</p>}
          <p className="older">Also waiting from earlier: {OLDER.checks} purchases with a reviewer and {OLDER.receipts} receipts. <Link href="/transactions">See all purchases →</Link></p>
        </div>
      </div>

      <details className="how">
        <summary>How is {short(CREDIT)} worked out?</summary>
        <p>{usd(MAY_COUNT)} of spending that may count × {PRODUCTION.rate}% {PRODUCTION.state} rate for purchases that count (QE) = {usd(CREDIT, 2)}.</p>
        <p>{PRODUCTION.state} has agreed this production can get up to <Term k="cap">{usd(CAP)}</Term> (sample figure), so {usd(CAP - CREDIT, 2)} of room is left. Card purchases only: labor isn’t covered yet. The +5% rural county bonus isn’t met so far. The state makes the final decision. <Link href="/tax">See the rules →</Link></p>
      </details>

      <div className="pair">
        <div className="panel">
          <div className="ph"><div><h2>Departments</h2><p>Each one spends only from its own <Term k="bucket">budget</Term>.</p></div><Link href="/buckets" style={{ fontSize: 12 }}>All budgets →</Link></div>
          {S.buckets.map(b => {
            const p = pct(b.spent, b.alloc);
            return (
              <div className="dept" key={b.id}>
                <div className="row"><b>{b.name}</b><span>{usd(b.alloc - b.spent)} left of {usd(b.alloc)}</span></div>
                <div className="bar"><i style={{ width: p + '%', background: p > 85 ? 'var(--warn)' : undefined }} /></div>
              </div>
            );
          })}
        </div>
        <div className="panel">
          <div className="ph"><div><h2>Latest purchases</h2><p>Each one is checked the moment it happens.</p></div><Link href="/transactions" style={{ fontSize: 12 }}>All purchases →</Link></div>
          {[TX[1], TX[0], TX[2], TX[4]].map(x => {
            const r = check(x);
            return (
              <Link className="buy" key={x.id} href={txHref(x)}>
                <span><b>{x.m}</b><small>{x.dept} · {x.when}</small></span>
                <span className="buy-r">{usd(x.amt, 2)}{x.exc && queued ? <span className="chip vio">Sent for review</span> : <TagChip r={r} />}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <Foot l="ILLUSTRATIVE WORKSPACE · SAMPLE PRODUCTION DATA" r={`All amounts in USD · ${PRODUCTION.program}`} />
    </>
  );
}
