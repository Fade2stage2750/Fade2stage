import type { Metadata } from 'next';
import Link from 'next/link';
import HeroCard from '@/components/HeroCard';
import HeroScene, { LocationBadge } from '@/components/HeroScene';
import { Questions, TryIt } from '@/components/SiteParts';

export const metadata: Metadata = {
  title: 'Fade2stage: production spend cards for film incentives',
  description: 'Issue department debit cards that instantly track state film incentives as money is spent.',
  alternates: { canonical: '/' },
};

const FAQ = [
  { q: 'Can I use Fade2stage on a real production today?', a: 'Not yet. Fade2stage is in early access. You can create an account and explore everything with a sample film, but it doesn’t issue real cards or hold money yet.' },
  { q: 'Which states does it work with?', a: 'Nevada is the first state with its rules built in. The goal is every state that offers a film incentive. The incentives map shows which ones do, and you can join the waitlist for yours.' },
  { q: 'I’m new to production. Is this for me?', a: 'Yes. The app uses everyday words, explains industry terms when you tap them, and starts you with a short guided tour.' },
  { q: 'Does Fade2stage decide what I get back?', a: 'No. It helps you spot what’s likely to count and keep good records. The state film office makes the final decision.' },
];

const BudgetArt = () => <div className="art" aria-hidden="true"><b>MM Budget</b>{[82, 58, 70, 40].map((w) => <i key={w}><span style={{ width: `${w}%` }} /></i>)}</div>;
const SwipeArt = () => <div className="art" aria-hidden="true"><b>Las Vegas Grip</b><em>$3,100</em><span className="chip">+$620</span></div>;
const LedgerArt = () => <div className="art" aria-hidden="true"><b>Audit Export</b>{[0, 1, 2, 3].map((r) => <u key={r}><s /><s /><s /></u>)}</div>;

const STEPS = [
  { title: '01. Import Movie Magic Budget', text: 'Lock department budgets and credit rules before day one.', Art: BudgetArt },
  { title: '02. Swipe & Auto-Tag Spend', text: 'Check vendor residency and W‑9 status automatically at point-of-sale.', Art: SwipeArt },
  { title: '03. Export Audit-Ready Wrap Ledger', text: 'One-click state tax credit ledger generation for production audit.', Art: LedgerArt },
];

export default function Page() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy"><div>
          <span className="chip hero-tag">PRODUCTION SPEND &amp; TAX-CREDIT INFRASTRUCTURE</span>
          <h1>Made for your <span className="take">next take.<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8C50 2 130 2 198 6" /></svg></span></h1>
          <p className="hero-lead">Issue department debit cards that instantly track state film incentives as money is spent—no wrap-week receipt chasing.</p>
          <div className="cta-row"><Link href="/signup" className="btn pri">Create Free Account →</Link><Link href="/incentives" className="btn">Explore Incentives Map</Link></div>
          <ul className="trust"><li>Import Movie Magic budgets</li><li>Swipe &amp; auto-tag tax credits</li><li>1-click audit export</li></ul>
          <p className="hero-live">Currently live in Nevada (Las Vegas &amp; rural counties) · More states coming soon</p>
        </div></div>
        <div className="hero-art"><HeroScene /><LocationBadge /><HeroCard /></div>
      </section>

      <section className="steps" aria-label="How it works">
        {STEPS.map(({ title, text, Art }) => <div key={title} className="panel"><div><h2>{title}</h2><p>{text}</p></div><Art /></div>)}
      </section>

      <Questions items={FAQ} />
      <TryIt title="Ready for your next take?" />
    </>
  );
}
