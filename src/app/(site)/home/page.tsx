import type { Metadata } from 'next';
import Link from 'next/link';
import { DemoLink, Questions, TryIt } from '@/components/SiteParts';
import SpendDemo from '@/components/SpendDemo';
import { freshBuckets } from '@/lib/data';
import { usd } from '@/lib/format';
import { spendRows } from '@/lib/spendDemo';
import { STATE_LIST } from '@/lib/states';

export const metadata: Metadata = { title: 'Fade2stage: production spend cards for film incentives', alternates: { canonical: '/' } };

const FAQ = [
  { q: 'Can I use Fade2stage on a real production today?', a: 'Not yet. Fade2stage is in early access. You can create an account and explore everything with a sample film, but it doesn’t issue real cards or hold money yet.' },
  { q: 'Which states does it work with?', a: 'Nevada is the first state with its rules built in. Texas is next to be added. The goal is every state that offers a film incentive.' },
  { q: 'I’m new to production. Is this for me?', a: 'Yes. The app uses everyday words, explains industry terms when you tap them, and starts you with a short guided tour.' },
  { q: 'Does Fade2stage decide what I get back?', a: 'No. It helps you spot what’s likely to count and keep good records. The state film office makes the final decision.' },
];

const RECEIPTS: [seller: string, note: string, tone: string, status: string][] = [
  ['Vegas Film Gear', 'Camera rental', '', 'Receipt added'],
  ['Silver State Catering', 'Crew meals', '', 'Receipt added'],
  ['Desert Light Rentals', 'Lighting package', 'vio', 'Sent for review'],
  ['Mojave Set Supply', 'Art department', 'warn', 'Needs receipt'],
];

export default function Page() {
  return (
    <>
      <section className="scene hero">
        <h1>Made for your next take.</h1>
        <p>Production spend cards that track state film incentives as money is spent.</p>
        <div className="ref-cta"><Link href="/signup" className="btn pri">Get started</Link><DemoLink>View the demo</DemoLink></div>
      </section>

      <section className="hero-demo" aria-labelledby="counts">
        <SpendDemo rows={spendRows()} />
        <h2 id="counts" className="big">Know what counts before you wrap.</h2>
        <p className="site-lead">Fade2stage checks every purchase against the state’s rules. Tap one above to see its answer: green qualifies, yellow needs review, red does not qualify.</p>
      </section>

      <section className="feature" aria-labelledby="f-budget">
        <div><h2 id="f-budget" className="big">Your budget, already sorted.</h2><p className="site-lead">Upload it from Movie Magic. Every line lands in the right department, so each one knows what it has left to spend.</p></div>
        <div className="shot">
          <div className="panel shot-bars">
            {freshBuckets().map((b) => (
              <div key={b.id}><span><b>{b.name}</b><small>{usd(b.alloc - b.spent)} left</small></span><i><i style={{ width: `${(b.spent / b.alloc) * 100}%` }} /></i></div>
            ))}
          </div>
        </div>
      </section>

      <section className="feature flip" aria-labelledby="f-cards">
        <div><h2 id="f-cards" className="big">A card for every department.</h2><p className="site-lead">Each card has one owner, one department and one limit. If something looks off, freeze it.</p></div>
        <div className="shot shot-cards">
          <div className="vcard back" aria-hidden="true"><div className="w">fade2stage</div><div className="k">Grip &amp; lighting</div><div className="n">•••• <em>7290</em></div><div className="b"><span>Sam Rivera</span><span>$10,000 limit</span></div></div>
          <div className="vcard"><div className="w">fade2stage</div><div className="k">Camera</div><div className="n">•••• <em>4821</em></div><div className="b"><span>Alex Morgan</span><span>$15,000 limit</span></div></div>
        </div>
      </section>

      <section className="feature" aria-labelledby="f-wrap">
        <div><h2 id="f-wrap" className="big">Wrap without the receipt hunt.</h2><p className="site-lead">Receipts and reviews stay with each purchase. You can see what’s missing while people are still on set to ask.</p></div>
        <div className="shot">
          <ul className="panel shot-list">{RECEIPTS.map(([seller, note, tone, status]) => <li key={seller}><span><b>{seller}</b><small>{note}</small></span><span className={`chip ${tone}`}>{status}</span></li>)}</ul>
        </div>
      </section>
      <p className="site-note shot-note">Screens show Desert Bloom, a sample film. Fade2stage is in early access and doesn’t issue real cards yet.</p>

      <section className="states" aria-labelledby="states">
        <h2 id="states" className="big">Starting in Nevada. Headed everywhere.</h2>
        <p className="site-lead">Every state writes its own rules, so we add them one at a time. The goal is every state with a film incentive.</p>
        <ul className="home-states">
          {STATE_LIST.map((s) => <li key={s.code} className={s.rulesReady ? 'ready' : undefined}><b>{s.name}</b><span>{s.rulesReady ? 'Rules built in' : 'Coming soon'}</span></li>)}
        </ul>
        <Link href="/film-incentives" className="site-more">See what counts in Nevada</Link>
      </section>

      <section className="audience" aria-labelledby="who">
        <h2 id="who" className="big">For the people who answer for the budget.</h2>
        <dl>
          <div><dt>Line producers and UPMs</dt><dd>See every department’s spending in one place, and which purchases still need an answer.</dd></div>
          <div><dt>Production accountants</dt><dd>Each purchase carries its budget code, receipt and the rule behind its answer.</dd></div>
          <div><dt>First-time producers</dt><dd>Learn how incentives work as you go, in plain words, with a sample film to practice on.</dd></div>
        </dl>
      </section>

      <Questions items={FAQ} />
      <TryIt title="Ready for your next take?" />
    </>
  );
}
