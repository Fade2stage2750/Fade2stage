import type { Metadata } from 'next';
import Link from 'next/link';
import { TryIt } from '@/components/SiteParts';
import StateMap from '@/components/StateMap';
import { RULES, TAGS } from '@/lib/rules';
import { STATE_LIST } from '@/lib/states';

export const metadata: Metadata = { title: 'Film incentives by state · Fade2stage', description: 'What counts toward Nevada’s film tax credit, in plain words, and which states are coming next.' };

const WHAT: Record<string, string> = {
  AR: 'Above-the-line cast and crew who live in Nevada', ANR: 'Above-the-line cast and crew from elsewhere',
  BR: 'Below-the-line crew who live in Nevada', BNR: 'Below-the-line crew from elsewhere',
  QE: 'Purchases that meet Nevada’s rules', NQ: 'Purchases that don’t',
};

export default function Page() {
  return (
    <>
      <section className="page-head map-head" data-paper="pink">
        <h1>Film incentives, one state at a time</h1>
        <div>
          <p>A film incentive is money a state gives back to productions that film there. Nevada is ready now. Click it on the map to open your account.</p>
          <ul className="map-key">
            {STATE_LIST.map((s) => <li key={s.code}>{s.name}<span className={`chip ${s.rulesReady ? '' : 'grey'}`}>{s.rulesReady ? 'Ready now' : 'Coming soon'}</span></li>)}
          </ul>
          <Link href="/signup" className="btn pri">Open an account</Link>
        </div>
        <StateMap />
      </section>

      <section aria-labelledby="nv">
        <div className="state-head"><h2 id="nv">Nevada</h2><span className="chip">Rules built in</span></div>
        <p className="site-lead">Fade2stage checks card purchases using the {RULES.length} budget codes in Nevada’s Schedule of Qualified Expenditures. Here is the short version.</p>
        <div className="panel site-table"><table>
          <thead><tr><th scope="col">What you pay for</th><th scope="col" className="num">Credit</th></tr></thead>
          <tbody>{TAGS.map(([code, , , rate]) => <tr key={code}><td>{WHAT[code]}</td><td className="num"><b className={rate === '0%' ? 'none' : undefined}>{rate}</b></td></tr>)}</tbody>
        </table></div>
        <p className="site-note">“Above the line” means roles like the writer, director, producers and lead cast. “Below the line” means the rest of the crew. Fade2stage checks purchases today; pay for cast and crew will come with payroll.</p>

        <h3>What makes a purchase count</h3>
        <ul className="site-list">
          <li>The seller has a physical location in Nevada, at least one full-time employee there (or the equivalent), and is registered to do business in the state.</li>
          <li>Flights are bought through a Nevada travel agency.</li>
          <li>Box and kit rentals are paid to a Nevada resident.</li>
          <li>The cost isn’t on the list of things that never count.</li>
        </ul>
        <Link href="/blog/why-a-las-vegas-purchase-might-not-count" className="site-more">Why a Las Vegas purchase might not count</Link>
        <p className="site-note">Based on the schedule revised in 2021. Rules change and approval isn’t automatic, so confirm with Film Nevada before you rely on a number.</p>
      </section>

      <section aria-labelledby="tx">
        <div className="state-head"><h2 id="tx">Texas</h2><span className="chip grey">Coming soon</span></div>
        <p className="site-lead">You can choose Texas in the app now and explore with the sample film. Texas’s own rules haven’t been added yet.</p>
      </section>

      <section aria-labelledby="more">
        <h2 id="more">Every other state with an incentive</h2>
        <p className="site-lead">That’s the goal. States will be added based on where productions need them first.</p>
      </section>
      <TryIt title="Test a purchase against Nevada’s rules" />
    </>
  );
}
