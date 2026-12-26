import type { Metadata } from 'next';
import Link from 'next/link';
import { TryIt } from '@/components/SiteParts';
import IncentivesMap from '@/components/IncentivesMap';
import { RULES, TAGS } from '@/lib/rules';

export const metadata: Metadata = { title: 'Film incentives by state · Fade2stage', description: 'A clickable map of which US states offer a film incentive, and what counts toward Nevada’s film tax credit in plain words.' };

const WHAT: Record<string, string> = {
  AR: 'Above-the-line cast and crew who live in Nevada', ANR: 'Above-the-line cast and crew from elsewhere',
  BR: 'Below-the-line crew who live in Nevada', BNR: 'Below-the-line crew from elsewhere',
  QE: 'Purchases that meet Nevada’s rules', NQ: 'Purchases that don’t',
};

export default function Page() {
  return (
    <>
      <section className="page-head">
        <span className="chip">50 states + DC</span>
        <h1>Film incentives across the United States</h1>
        <p>A film incentive is money a state gives back to productions that film there. Click a state to see where it stands.</p>
        <IncentivesMap />
        <p className="site-note">Checked December 2026. Programs open, close and run out of money during the year, so confirm with the state film office before you budget.</p>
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

      <TryIt title="Test a purchase against Nevada’s rules" />
    </>
  );
}
