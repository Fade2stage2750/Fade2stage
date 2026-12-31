import type { Metadata } from 'next';
import Link from 'next/link';
import { Camera, CircleCheck, FileSpreadsheet, SlidersHorizontal, Tags, TriangleAlert, CircleX } from 'lucide-react';
import Compare from '@/components/Compare';
import DebitCard from '@/components/DebitCard';
import DeptBuilder from '@/components/DeptBuilder';
import HeroScene from '@/components/HeroScene';
import { Questions } from '@/components/SiteParts';
import SwipeSim from '@/components/SwipeSim';

export const metadata: Metadata = {
  title: 'Fade2stage: Know Before You Wrap',
  description: 'Film tax credit clarity, built into every transaction.',
  alternates: { canonical: '/' },
};

const FLAGS = [
  ['green', 'Green', 'Meets the applicable eligibility rules.'],
  ['yellow', 'Yellow', 'Needs further review.'],
  ['red', 'Red', 'Does not meet the applicable eligibility rules.'],
];

const FEATURES = [
  { Icon: Tags, title: 'Real-Time Compliance Tagging', text: 'Green, Yellow, and Red flags at point of sale.' },
  { Icon: SlidersHorizontal, title: 'Budget-Synced Department Cards', text: 'Import Movie Magic Budgeting categories with hard department caps.', soon: 'Live cards coming soon' },
  { Icon: Camera, title: 'Instant On-Set Receipt & W-9 Capture', text: 'Crew snaps receipts on set while Fade2stage flags missing forms automatically.', soon: 'Coming soon' },
  { Icon: FileSpreadsheet, title: 'One-Click Wrap & CPA Export', text: 'Export clean ledgers directly to QuickBooks or your production accountant.', soon: 'Coming soon' },
];

// The pictures beside the three steps. They repeat what the text says, so screen readers skip them.
const BudgetArt = () => (
  <div className="mock"><div className="mock-top"><b>Desert Bloom</b><span className="chip">Budget imported</span></div>
    {[['Art Dept', '$15,000', 60], ['Locations', '$20,000', 80], ['Grip & Electric', '$18,000', 72], ['Wardrobe', '$8,000', 32], ['Transpo', '$12,000', 48]].map(([n, a, w]) => <div key={n} className="mock-line"><span>{n}</span><i><s style={{ width: `${w}%` }} /></i><b>{a}</b></div>)}
  </div>
);
const CardsArt = () => <div className="fan"><DebitCard dept="Transpo" last4="3075" cap="$12,000" /><DebitCard dept="Locations" last4="7306" cap="$20,000" /><DebitCard cap="$15,000" /></div>;
const LedgerArt = () => (
  <div className="mock"><div className="mock-top"><b>Wrap ledger</b><span className="chip grey">Sample</span></div>
    {([['Vegas Grip & Lighting', '$2,400', 'green'], ['Mojave Prop House', '$1,180', 'green'], ['Desert Diner', '$485', 'yellow'], ['Online prop order', '$620', 'red']] as const).map(([n, a, f]) => <div key={n} className="mock-line"><span>{n}</span><b>{a}</b><em className={f}>{f === 'green' ? <CircleCheck /> : f === 'yellow' ? <TriangleAlert /> : <CircleX />}{{ green: 'Qualified', yellow: 'Needs review', red: 'Excluded' }[f]}</em></div>)}
  </div>
);
const STEPS = [
  { title: 'Create Your Production & Import Your Budget', text: 'Set up your workspace in minutes, upload Movie Magic categories, and fund your account—no personal credit checks required.', soon: 'Account funding coming soon', Art: BudgetArt },
  { title: 'Issue Virtual & Physical Cards to Department Heads', text: 'Give department heads and PAs controlled cards for props, meals, hardware runs, and local rentals.', soon: 'Coming soon', Art: CardsArt },
  { title: 'Swipe, Tag & Export for Audit', text: 'Categorize spend by state incentive rules in real time and cut wrap accounting from weeks to hours.', soon: 'Live tagging and exports coming soon', Art: LedgerArt },
];

const FAQ = [
  { q: 'Is Fade2stage a bank or a credit card?', a: 'Neither. Fade2stage is software, not a bank, and the cards are designed as debit cards: they spend money the production has already put in, so there is no credit line to pay back. Accounts and cards have to come from a licensed banking partner, and we will name that partner before you fund anything.' },
  { q: 'How fast can we set up a production and issue cards?', a: 'Creating an account takes minutes. Today you can explore a sample production and upload a Movie Magic Budgeting export to see it sorted into departments. Real cards aren’t being issued yet because we still need a card partner, so please don’t plan a shoot around them.' },
  { q: 'Does Fade2stage replace our payroll company or production accountant?', a: 'No. Fade2stage covers purchases, not wages, so keep your payroll company for cast and crew, including union crew. Your production accountant stays in charge of the books and gets cleaner records to work from.' },
  { q: 'Which state tax credit rules does the card support?', a: 'Nevada is the first state with its rules built in, and more states are being added. Fade2stage helps you spot what is likely to count; the state film office always makes the final decision.' },
];

export default function Page() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy"><div>
          <span className="chip hero-tag">NOW ONBOARDING PRODUCTIONS • NEVADA FIRST</span>
          <h1>Know Before <span className="take">You Wrap.<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8C50 2 130 2 198 6" /></svg></span></h1>
          <p className="hero-sub">Film tax credit clarity, built into every transaction.</p>
          <p className="hero-lead">Fade2stage brings film tax credit rules into production debit card spending, helping you understand which expenses may qualify for incentives before the financial wrap process.</p>
          <ul className="hero-flags">{FLAGS.map(([flag, name, text]) => <li key={flag}><i className={`flag ${flag}`} aria-hidden="true" /><span><b>{name}:</b> {text}</span></li>)}</ul>
          <p className="hero-end">Spend smarter. Wrap easier.</p>
          <div className="cta-row"><Link href="/signup" className="btn pri">Get Started</Link><a href="#features" className="btn">Learn more</a></div>
          <p className="hero-now">Today you can create an account, explore a sample production and try a budget import. Live cards, W-9 checks and exports are coming soon.</p>
        </div></div>
        <div className="hero-art"><HeroScene /><div className="hero-stack"><DebitCard cap="$15,000" /><SwipeSim /></div></div>
      </section>

      <section id="features" className="l-sec">
        <h2>Stop Chasing Receipts and Losing Tax Credits at Wrap</h2>
        <DeptBuilder />
        <ul className="feats">{FEATURES.map(({ Icon, title, text, soon }) => <li key={title}><Icon aria-hidden /><h3>{title}</h3><p>{text}</p>{soon && <span className="chip warn">{soon}</span>}</li>)}</ul>
      </section>

      <section id="how-it-works" className="l-sec l-steps">
        <h2>Built for How Film Sets Actually Spend</h2>
        <ol>{STEPS.map(({ title, text, soon, Art }, i) => <li key={title}><div><span className="num" aria-hidden="true">{i + 1}</span><h3>{title}</h3><p>{text}</p><span className="chip warn">{soon}</span></div><div className="step-art" aria-hidden="true"><Art /></div></li>)}</ol>
      </section>

      <section className="l-sec"><h2>Why Switch to Fade2stage</h2><Compare /></section>

      <Questions items={FAQ} />

      <section className="site-try"><div>
        <h2>Ready to Keep Every Dollar on Set Audit-Ready?</h2>
        <p>Create your account today and see how tax-credit compliance can run on autopilot, from day one of prep through final wrap.</p>
        <div className="cta-row"><Link href="/signup" className="btn pri">Get Started</Link><a href="#how-it-works" className="btn">Learn more</a></div>
      </div></section>
    </>
  );
}
