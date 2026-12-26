'use client';
// The public referral page. Applications are saved to Supabase by applyAction.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { applyAction } from '@/app/(site)/referrals/actions';
import { DemoLink, Questions } from '@/components/SiteParts';
import { BUDGET_STEPS, MAX, PROFIT_SHARE, ROLES, TIERS, budgetLabel, checkApplication, tierFor, type Application, type ApplicationErrors } from '@/lib/referrals';

const EMPTY: Application = { name: '', email: '', role: '', link: '', states: '', budget: '', own: false, message: '' };
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

const VALUES: { title: string; body: string; soon?: boolean }[] = [
  { title: 'Real-Time Incentive Tracking', body: 'Production spend cards that track state film incentives as money is spent, flagging non-qualifying spend before audit issues happen.' },
  { title: 'Audit-Ready Wrap Exports', body: 'Automated Schedule of Qualified Expenditures and local-hire residency tracking ready for CPAs and state film offices.', soon: true },
  { title: 'Founding LP Perks', body: 'Zero upfront retainers, waived setup fees on your own production, and direct input into new compliance features.' },
];

const FAQ: { q: string; a: string }[] = [
  { q: 'What is the “Prep-to-Wrap” full-project rule?', a: 'The production you refer must use Fade2stage for the whole project, from prep through wrap. If it starts late or stops partway through, it doesn’t qualify for the base payout or the 3% profit bonus.' },
  { q: 'How is the $1,000 base + 3% net profit bonus calculated and paid?', a: 'The base payout depends on the production’s budget: $250 for $10K–$99K, and $1,000 for $100K–$20M. The bonus is 3% of the net profit Fade2stage earns from that production. Both are paid after the production wraps and its final fees settle. Your written partner agreement will spell out how net profit is worked out and when you’re paid.' },
  { q: 'How do $20M+ custom inquiries work?', a: 'Choose “$20M+ Custom Inquiry” in the form and tell us about the production in your message. Larger shoots don’t use the standard payouts, so we agree on the terms with you directly and put them in writing.' },
  { q: 'How does Fade2stage protect production data and CPA workflows?', a: 'You don’t need to share any budgets, payroll or crew details to apply, so please leave them out of your message. Fade2stage is still in its early stage, and the demo uses sample data only. Fade2stage helps organize spending for review; your CPA and the state film office always make the final call on what qualifies.' },
];

export default function Referrals() {
  const [step, setStep] = useState(BUDGET_STEPS.indexOf(1_000_000));
  const [form, setForm] = useState<Application>(EMPTY);
  const [err, setErr] = useState<ApplicationErrors>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const doneRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const goToMessage = useRef(false);

  const budget = BUDGET_STEPS[step];
  const tier = tierFor(budget);
  const custom = form.budget === 'studio';

  const set = <K extends keyof Application>(k: K, v: Application[K]) => { setForm((f) => ({ ...f, [k]: v })); setErr((e) => ({ ...e, [k]: undefined })); };

  const toForm = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('apply')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  };
  const askCustom = () => { if (done) { setDone(false); setForm(EMPTY); } set('budget', 'studio'); goToMessage.current = true; toForm(); };

  // After "custom inquiry", put the cursor in the message box without interrupting the scroll.
  useEffect(() => {
    if (!goToMessage.current || !custom) return;
    goToMessage.current = false;
    document.getElementById('r-message')?.focus({ preventScroll: true });
  });
  useEffect(() => { if (done) doneRef.current?.focus(); }, [done]);

  const showErrors = (bad: ApplicationErrors) => {
    setErr(bad);
    const first = Object.keys(bad)[0];
    if (first) formRef.current?.querySelector<HTMLElement>(`#r-${first}`)?.focus();
    return !!first;
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setProblem('');
    if (showErrors(checkApplication(form))) return;
    setBusy(true);
    try {
      const r = await applyAction(form);
      if (r.ok) setDone(true);
      else { showErrors(r.err); setProblem(r.problem ?? ''); }
    } catch {
      setProblem('We couldn’t reach Fade2stage. Your answers are still here, so check your connection and try again.');
    } finally { setBusy(false); }
  };

  const attrs = (k: keyof Application) => ({ id: `r-${k}`, name: k, 'aria-invalid': err[k] ? true : undefined, 'aria-describedby': err[k] ? `r-${k}-err` : undefined });
  const fieldErr = (k: keyof Application) => err[k] && <div className="err" id={`r-${k}-err`}>{err[k]}</div>;

  return (
    <>
        <section className="page-head" data-paper="yellow">
          <span className="chip vio">Founding Production Partner</span>
          <h1>Earn a $1,000 Base Payout + 3% Profit Bonus for Every Production You Bring to Fade2stage.</h1>
          <p>Built for Line Producers and UPMs who track state film incentives as money is spent. Introduce peer productions that run on Fade2stage from prep through wrap and earn a guaranteed base payout plus 3% of net platform profit—with custom executive terms for $20M+ shoots.</p>
          <div className="ref-cta">
            <button type="button" className="btn pri" onClick={toForm}>Apply to be a partner</button>
            <DemoLink>View the demo, no account needed</DemoLink>
          </div>
        </section>

        <section aria-labelledby="payouts">
          <h2 id="payouts">Program rules and payouts</h2>
          <div className="three">
            {TIERS.map((t) => (
              <div key={t.id} className={`panel ref-tier${t.id === tier.id ? ' on' : ''}`}>
                <h3>{t.name}</h3>
                <small>{t.range} budget</small>
                {t.base !== null
                  ? <><b>{usd(t.base)} Base</b><span>+ {PROFIT_SHARE}</span></>
                  : <><b>Custom</b><span>Executive Structure</span><button type="button" className="ref-link" onClick={askCustom}>Send a Personalized Message</button></>}
              </div>
            ))}
          </div>
          <div className="banner warn ref-rule"><p><strong>Full-Project Rule:</strong> To qualify for the base payout and 3% profit bonus, the referred production must use Fade2stage from prep through wrap.</p></div>

          <div className="panel ref-est">
            <div>
              <label htmlFor="r-slider">Production budget</label>
              <output htmlFor="r-slider" className="ref-budget">{budgetLabel(budget)}</output>
              <input id="r-slider" type="range" min={0} max={BUDGET_STEPS.length - 1} step={1} value={step} aria-valuetext={budget === Infinity ? 'Over $20M' : budgetLabel(budget)} onChange={(e) => setStep(Number(e.target.value))} />
              <div className="ref-ends" aria-hidden="true"><span>$10K</span><span>$20M+</span></div>
            </div>
            <div className="ref-result" aria-live="polite">
              <small>{tier.base !== null ? 'You would earn' : 'Over $20M'}</small>
              {tier.base !== null
                ? <><b>{usd(tier.base)} Base Payout</b><span>+ {PROFIT_SHARE}</span></>
                : <><b>Custom Studio Inquiry</b><button type="button" className="btn pri" onClick={askCustom}>Send a custom inquiry</button></>}
            </div>
          </div>
        </section>

        <section aria-labelledby="why">
          <h2 id="why">Why LPs & UPMs Run Their Own Shoots on Fade2stage</h2>
          <div className="three">
            {VALUES.map((v) => (
              <div key={v.title} className="panel ref-value"><h3>{v.title}</h3>{v.soon && <span className="chip grey">Coming soon</span>}<p>{v.body}</p></div>
            ))}
          </div>
        </section>

        <section id="apply" className="ref-apply" aria-labelledby="apply-title">
          <div className="panel auth-form">
            {done ? (
              <>
                <h2 id="apply-title" ref={doneRef} tabIndex={-1}>We have your application</h2>
                <p className="sub">Thank you, {form.name.trim()}. We’ll reply to {form.email.trim()}.</p>
                <button type="button" className="btn" onClick={() => { setForm(EMPTY); setDone(false); }}>Send another application</button>
              </>
            ) : (
              <form ref={formRef} onSubmit={submit} noValidate>
                <h2 id="apply-title">Become a founding partner</h2>
                <p className="sub">Tell us about you and the production you have in mind.</p>
                <div className="f"><label htmlFor="r-name">Full Name</label><input {...attrs('name')} maxLength={MAX.name} autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} />{fieldErr('name')}</div>
                <div className="f"><label htmlFor="r-email">Work Email</label><input {...attrs('email')} maxLength={MAX.email} type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} />{fieldErr('email')}</div>
                <div className="f"><label htmlFor="r-role">Role</label><select {...attrs('role')} value={form.role} onChange={(e) => set('role', e.target.value)}><option value="">Choose your role</option>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>{fieldErr('role')}</div>
                <div className="f"><label htmlFor="r-link">IMDb or LinkedIn URL (optional)</label><input {...attrs('link')} maxLength={MAX.link} type="url" autoComplete="url" value={form.link} onChange={(e) => set('link', e.target.value)} />{fieldErr('link')}</div>
                <div className="f"><label htmlFor="r-states">Primary State(s)</label><input {...attrs('states')} maxLength={MAX.states} placeholder="Nevada, Texas" value={form.states} onChange={(e) => set('states', e.target.value)} />{fieldErr('states')}</div>
                <div className="f"><label htmlFor="r-budget">Upcoming Production Budget Range</label><select {...attrs('budget')} value={form.budget} onChange={(e) => set('budget', e.target.value)}><option value="">Choose a range</option>{TIERS.map((t) => <option key={t.id} value={t.id}>{t.formLabel}</option>)}</select>{fieldErr('budget')}</div>
                <label className="tick"><input type="checkbox" name="own" checked={form.own} onChange={(e) => set('own', e.target.checked)} />I plan to use Fade2stage on my own upcoming production</label>
                <div className={`f${custom ? ' ref-hot' : ''}`}><label htmlFor="r-message">Personalized Message{custom ? '' : ' (optional)'}</label><textarea {...attrs('message')} maxLength={MAX.message} rows={4} value={form.message} onChange={(e) => set('message', e.target.value)} />{custom && <div className="h">Tell us about the production, its timing and the terms you have in mind.</div>}</div>
                {problem && <div className="banner bad" role="alert"><p>{problem}</p></div>}
                <button className="btn pri" disabled={busy}>{busy ? 'Sending…' : 'Submit application'}</button>
              </form>
            )}
          </div>
        </section>

      <Questions items={FAQ} />
    </>
  );
}
