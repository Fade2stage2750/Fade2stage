'use client';
import { PRODUCTION } from '@/lib/production';
import Term from '@/components/Term';
import { useStore, type State } from '@/components/Store';
import { Foot, Kpi } from '@/components/ui';
import Tester from '@/components/Tester';
import { ACC, RULES, TAGS, isExp, isLabor, tagTxt, type Account } from '@/lib/rules';

const ALL = RULES.map(r => ACC[r[0]]);
const inFilter = (a: Account, f: State['rf']) => f === 'all' || (f === 'card' && !!a.q && isExp(a)) || (f === 'labor' && isLabor(a)) || (f === 'nq' && !a.q);
const count = (f: State['rf']) => ALL.filter(a => inFilter(a, f)).length;

const CONDS: [string, string][] = [
  ['Nevada business', 'Every QE purchase must come from a Nevada business (NRS 360.7591). Under NRS 360.7583 that means a physical location in Nevada, at least one full-time equivalent employee in Nevada, and registration to transact business in Nevada. Otherwise it is NQ. For now a reviewer assesses this from each purchase’s receipt; vendor verification comes in a later version.'],
  ['Travel & living', 'Flights and travel qualify only if purchased through a Nevada travel agency.'],
  ['Insurance', 'Policies qualify only if purchased through a Nevada insurance agency.'],
  ['Box/kit rentals', 'Qualify only when paid to Nevada residents.'],
  ['Mileage', 'Only the portion driven in Nevada qualifies.'],
  ['Pass-through', 'Property a Nevada vendor gets from out of state qualifies only if the vendor regularly deals in it, and pass-through can’t exceed 50% of property bought, rented or leased.'],
  ['Never qualifies', 'Story rights, music clearances, Dolby/SDDS and other license fees, stock footage, publicity, legal & accounting, screenings, parking tickets and the completion bond.'],
];
const PROD: [string, string, string][] = [
  ['15%', 'Nevada qualified expenses (QE) bought on cards', 'Applied to every card purchase'],
  ['+5%', 'More than 50% of filming days in a qualified rural county', '0 of 18 days so far (sample schedule)'],
  ['15% / 12%', 'Labor rates: Nevada residents 15%, non-resident above-the-line 12%', 'Labor · not covered yet'],
  ['+5%', 'More than 50% of below-the-line crew are Nevada residents, by workdays (not extras)', 'Labor · not covered yet'],
  ['$750,000', 'Compensation cap for any one individual', 'Labor · not covered yet'],
  ['10% / 5%', 'Producer caps: Nevada-resident producers above 10%, non-resident producers above 5% of qualified Nevada spend', 'Labor · not covered yet'],
];

export default function Tax() {
  const { S, update } = useStore();
  const q = S.rq.trim().toLowerCase(), f = S.rf;
  const list = ALL.filter(a => inFilter(a, f) && (!q || `${a.code} ${a.d} ${a.sec} ${a.c}`.toLowerCase().includes(q)));
  return (
    <>
      <h1>{PRODUCTION.state} tax credit rules</h1>
      <p className="sub">Nevada Transferable Tax Credit for Film · <Term k="schedule">Schedule of Qualified Expenditures</Term> (Rev. 2021). These are the rules for {PRODUCTION.name}, because it films in {PRODUCTION.state}. Each state has its own.</p>
      <div className="kpis">
        <Kpi l={<Term k="eligible">May count</Term>} v="$1,168,895" s="91% of spend · subject to review" hl />
        <Kpi l={<Term k="review">Needs review</Term>} v="$77,070" s="12 expenses · 6% of spend" />
        <Kpi l={<Term k="nq">Doesn’t count (NQ)</Term>} v="$38,535" s="3% of spend · earns no credit" />
        <Kpi l="Accounts on file" v={RULES.length} s={`${count('card')} can count on cards · ${count('nq')} never count`} />
      </div>
      <Tester />
      <div className="two wide" style={{ marginBottom: 24 }}>
        <div className="panel">
          <div className="ph"><div><h2>Rates by tag</h2><p>Every account in the schedule carries one of these tags.</p></div></div>
          <div className="scroll"><table className="stack"><thead><tr><th>TAG</th><th>MEANS</th><th>TYPE</th><th className="num">RATE</th><th>ON CARDS</th></tr></thead><tbody>
            {TAGS.map(t => (
              <tr key={t[0]}>
                <td><b>{t[0]}</b></td><td>{t[1]}{t[4] && <small>{t[4]}</small>}</td><td style={{ color: 'var(--muted)' }}>{t[2]}</td><td className="num">{t[3]}</td>
                <td>{t[2] === 'Expense' ? <span className="chip">Checked at purchase</span> : <span className="chip grey">Not covered yet</span>}</td>
              </tr>
            ))}
          </tbody></table></div>
          <h3>Checked on every card purchase</h3>
          {CONDS.map(c => (
            <div className="kv" key={c[0]} style={{ alignItems: 'flex-start' }}><span style={{ flex: 'none', width: 130, color: 'var(--ink)', fontWeight: 500 }}>{c[0]}</span><b style={{ fontWeight: 400, color: 'var(--muted)', textAlign: 'left', flex: 1 }}>{c[1]}</b></div>
          ))}
        </div>
        <div className="panel">
          <h2 style={{ marginBottom: 6 }}>Production-level rules</h2>
          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 12px' }}>Rates, bonuses and caps that apply across Desert Bloom.</p>
          {PROD.map((p, i) => (
            <div className="step" key={i} style={{ margin: '12px 0' }}><b style={{ flex: 'none', width: 72, fontSize: 15, fontWeight: 600 }}>{p[0]}</b><div style={{ flex: 1 }}><b style={{ fontWeight: 400 }}>{p[1]}</b><p>{p[2]}</p></div></div>
          ))}
          <div className="note" style={{ marginTop: 8, padding: 14 }}><b style={{ fontSize: 13 }}>Card purchases only, for now</b><p style={{ fontSize: 11, margin: 0 }}>Fade2stage checks expense accounts (QE/NQ) on every card. Labor rules (residency forms, labor rates, the crew bonus and compensation caps) aren’t covered yet.</p></div>
        </div>
      </div>
      <div className="panel" id="rulebook">
        <div className="ph"><div><h2>Rulebook · {RULES.length} Nevada accounts</h2><p>Search the schedule the cards are hard-coded with.</p></div><span className="lbl">REV. 2021</span></div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
          <div className="f" style={{ margin: 0, flex: '1 1 240px' }}><input id="rq" placeholder="Search by account, name or section, e.g. 2700, flights, wardrobe" value={S.rq} onChange={e => update(s => { s.rq = e.target.value; })} aria-label="Search the rulebook" /></div>
          <div className="filters" style={{ margin: 0 }}>
            {([['card', 'Card purchases'], ['labor', 'Labor'], ['nq', 'Never qualifies'], ['all', 'All']] as [State['rf'], string][]).map(([k, label]) => (
              <button key={k} className={f === k ? 'on' : ''} onClick={() => update(s => { s.rf = k; })}>{label} · {count(k)}</button>
            ))}
          </div>
        </div>
        <div className="scroll" style={{ maxHeight: 560, overflowY: 'auto' }}><table className="stack"><thead><tr><th>ACCT</th><th>DESCRIPTION</th><th>SECTION</th><th>QUALIFIES</th><th>TAG</th><th>CONDITION</th></tr></thead><tbody>
          {list.length ? list.map(a => (
            <tr key={a.code}>
              <td style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{a.code}</td><td>{a.d}</td>
              <td style={{ color: 'var(--muted)', fontSize: 12 }}>{a.sec}</td>
              <td>{a.q ? <span className="chip">Yes</span> : <span className="chip grey">No</span>}</td>
              <td style={{ whiteSpace: 'nowrap' }}>{tagTxt(a)}</td>
              <td style={{ color: 'var(--muted)', fontSize: 12 }}>{a.c}</td>
            </tr>
          )) : <tr><td colSpan={6} style={{ color: 'var(--muted)', padding: '24px 12px' }}>No accounts match that search.</td></tr>}
        </tbody></table></div>
        <p style={{ fontSize: 11, color: 'var(--muted)', margin: '12px 0 0' }}>Showing {list.length} of {RULES.length}. Transcribed from the schedule you supplied; not legal or tax advice.</p>
      </div>
      <Foot l="RULES FROM NEVADA SCHEDULE OF QUALIFIED EXPENDITURES · REV. 2021" r={`All amounts in USD · ${PRODUCTION.program}`} />
    </>
  );
}
