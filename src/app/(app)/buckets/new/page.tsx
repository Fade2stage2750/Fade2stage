'use client';
import { PRODUCTION } from '@/lib/production';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { useStore, findBucket } from '@/components/Store';
import { Foot } from '@/components/ui';
import { usd } from '@/lib/format';

export default function NewBucket() {
  const { S, update } = useStore();
  const router = useRouter();
  const NB = S.nb, e = S.err;
  const s = findBucket(S, NB.src) || S.buckets[0], a = +NB.amt || 0, avail = s.alloc - s.spent;
  const set = (k: 'name' | 'amt' | 'src', v: string) => update(st => { st.nb[k] = k === 'amt' ? v.replace(/[^0-9.]/g, '') : v; st.err = {}; });

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const err: Record<string, string> = {}, name = NB.name.trim(), amt = +NB.amt;
    if (!name) err.name = 'Enter a department name.';
    else if (S.buckets.some(b => b.name.toLowerCase() === name.toLowerCase())) err.name = 'A department with this name already has a budget.';
    if (!(amt > 0)) err.amt = 'Enter an amount above $0.';
    else if (amt > s.alloc - s.spent) err.amt = `${s.name} only has ${usd(s.alloc - s.spent)} available to transfer.`;
    if (Object.keys(err).length) { update(st => { st.err = err; }); return; }
    update(st => {
      const src = findBucket(st, s.id), id = 'b' + Date.now();
      src.alloc -= amt;
      st.buckets.push({ id, name, alloc: amt, spent: 0, cards: 0, isNew: true });
      st.lastNew = id;
      st.flash = { view: 'buckets', title: `${name} budget created`, text: `${usd(amt)} moved from ${src.name}. Your production budget is unchanged.`, chip: 'Budget created' };
      st.nb = { name: '', amt: '', src: 'pay' };
    });
    router.push('/buckets');
  };

  return (
    <>
      <Link className="back" href="/buckets">← Department budgets</Link>
      <h1>Create a department budget</h1>
      <p className="sub">Give a department its own share of the money and its own cards.</p>
      <div className="two">
        <form className="panel" noValidate onSubmit={submit}>
          <div className="ex">PROTOTYPE EXAMPLE · prefilled with Wardrobe / $50,000 / Travel &amp; other · edit anything</div>
          <h3 style={{ marginTop: 0 }}>01 &nbsp;Department details</h3>
          <div className="f"><label htmlFor="bn">Department name *</label><input id="bn" value={NB.name} onChange={ev => set('name', ev.target.value)} autoComplete="off" /><div className={e.name ? 'err' : 'h'}>{e.name || 'Use a department name your production team will recognize.'}</div></div>
          <div className="f"><label htmlFor="bp">Production</label><input id="bp" value={`${PRODUCTION.name} · ${PRODUCTION.city}, ${PRODUCTION.state}`} disabled /></div>
          <h3>02 &nbsp;Fund this budget</h3>
          <div className="f"><label htmlFor="ba">Budget amount *</label><div className="money"><input id="ba" inputMode="decimal" value={NB.amt} onChange={ev => set('amt', ev.target.value)} /></div><div className={e.amt ? 'err' : 'h'}>{e.amt || 'USD · This is the maximum total spend available to this department.'}</div></div>
          <div className="f"><label htmlFor="bs">Funding source *</label>
            <select id="bs" value={s.id} onChange={ev => set('src', ev.target.value)}>
              {S.buckets.map(b => <option key={b.id} value={b.id}>Transfer from {b.name} ({usd(b.alloc - b.spent)} available)</option>)}
            </select>
            <div className="h">All $2,400,000 is already shared out, so this money comes from other departments. The total stays the same.</div>
          </div>
          <div className="box">
            <div className="kv"><span>{s.name} budget</span><b>{usd(s.alloc)} → {usd(s.alloc - a)}</b></div>
            <div className="kv"><span>Available after transfer</span><b>{usd(avail - a)}</b></div>
            <div className="kv"><span>New {NB.name || 'department'} budget</span><b>{usd(a)}</b></div>
          </div>
          <h3>03 &nbsp;Spending safeguards</h3>
          <ul className="check"><li>Stop the card when the budget runs out</li><li>Check every purchase against the state’s incentive rules</li></ul>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>Cards can be assigned after creation. No cards will be issued or moved by this transfer.</p>
          <div className="actions"><Link className="btn" href="/buckets">Cancel</Link><button className="btn pri" type="submit">Create budget</button></div>
        </form>
        <div>
          <div className="panel">
            <h2 style={{ marginBottom: 16 }}>Budget preview</h2>
            <div className="lbl" style={{ color: 'var(--vio)', textTransform: 'uppercase' }}>{NB.name || 'New budget'}</div>
            <b style={{ display: 'block', fontSize: 34, fontFamily: 'var(--mono)', letterSpacing: '-.04em', fontWeight: 500 }}>{usd(a)}</b>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 12px' }}>Available immediately after creation</p>
            <div className="kv"><span>Cards assigned</span><b>0</b></div>
            <div className="kv"><span>Spent so far</span><b>$0</b></div>
            <div className="kv"><span>Transferred from</span><b>{s.name}</b></div>
            <div className="note ok" style={{ marginTop: 12, padding: 14 }}><b style={{ fontSize: 13 }}>Production budget stays at $2,400,000</b><p style={{ fontSize: 13, margin: 0 }}>No new money is added. Past spending and cards stay where they are.</p></div>
          </div>
          <div className="note"><b>Ready for the department’s first take.</b><p>After creating this budget, give the {NB.name || 'new'} team cards so they can spend it.</p></div>
        </div>
      </div>
      <Foot l="ILLUSTRATIVE WORKSPACE · PREFILLED CREATION EXAMPLE" />
    </>
  );
}
