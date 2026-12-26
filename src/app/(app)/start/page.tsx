'use client';
// Start here: the whole production lifecycle in three phases (Prep, Production, Wrap), each step linking to where
// it happens. Below that, the hands-on guide with sample data and the plain-language word list.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/Store';
import { Foot } from '@/components/ui';
import { GUIDE, guideProgress } from '@/lib/guide';
import { GLOSSARY } from '@/lib/glossary';

type Step = { title: string; text: string; href: string; link: string };
type Phase = { key: 'prep' | 'production' | 'wrap'; badge: string; chip: string; subtitle: string; steps: Step[] };

const PHASES: Phase[] = [
  {
    key: 'prep', badge: 'PREP', chip: 'vio',
    subtitle: 'Set up your show, allocate department budgets, and get your crew ready to roll.',
    steps: [
      { title: 'Fund Your Production', text: 'Deposit your production budget and upload your state tax credit approval letter (if you have one) to set up your show.', href: '/overview', link: 'See your production' },
      { title: 'Upload or Build Your Budget', text: 'Import your budget from Movie Magic (or any budgeting software) or build one directly on the platform. Your department buckets are created automatically so you can push funds to each department.', href: '/buckets/import', link: 'Upload your budget' },
      { title: 'Hire & Onboard Your Crew', text: 'Once your funds are settled, head to the Crews tab to send digital start paperwork and deal memos to your team.', href: '/hiring', link: 'Open crew hiring' },
      { title: 'Issue Production Cards', text: 'Once start paperwork is complete, issue Fade2stage cards to your department heads and key crew. Every swipe automatically flags which expenses qualify—and which don’t—for your tax credit, and cardholders can scan and upload receipts right after purchase.', href: '/cards/new', link: 'Issue a card' },
    ],
  },
  {
    key: 'production', badge: 'PRODUCTION', chip: '',
    subtitle: 'Stay on top of your budget in real time while cameras are rolling.',
    steps: [
      { title: 'Track Your Budget Live on Set', text: 'Monitor real-time department balances, reallocate funds between buckets on the fly, and catch non-qualifying purchases during principal photography—eliminating daily spreadsheet guesswork. Every purchase is color-coded the moment it posts: green qualifies for your tax credit, yellow needs review, and red does not qualify.',href: '/buckets', link: 'See department budgets' },
    ],
  },
  {
    key: 'wrap', badge: 'WRAP', chip: 'warn',
    subtitle: 'Close out your show and submit your audit without the paperwork panic.',
    steps: [
      { title: 'Wrap & Submit Your Audit', text: 'Once you wrap, export your completed cost report and send your audit packet straight to your CPA or state film office.', href: '/reports', link: 'Open reports' },
    ],
  },
];

export default function Start() {
  const { S, update } = useStore();
  const router = useRouter();
  const n = guideProgress(S);
  const next = GUIDE.find(g => !g.done(S));
  const go = (href: string) => { update(s => { s.guide = true; }); router.push(href); };
  let num = 0;
  return (
    <>
      <h1>Start Here: Welcome to Fade2stage</h1>
      <p className="sub">Built for your entire production lifecycle—from prep through wrap—so you can manage department budgets, onboard local crew, track live spending on set, and automate tax-credit compliance.</p>

      <div className="phases">
        {PHASES.map(p => (
          <section key={p.key} className={`panel phase ${p.key}`} aria-labelledby={`ph-${p.key}`}>
            <div className="phase-head">
              <span className={`chip ${p.chip}`} id={`ph-${p.key}`}>{p.badge}</span>
              <p>{p.subtitle}</p>
            </div>
            <ol className="phase-steps">
              {p.steps.map(s => {
                num += 1;
                return (
                  <li key={s.title} value={num}>
                    <span className="num" aria-hidden="true">{num}</span>
                    <div>
                      <b>{s.title}</b>
                      <p>{s.text}</p>
                      <Link className="step-link" href={s.href}>{s.link} →</Link>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      <div className="panel tour">
        <div>
          <b>Want to try it hands-on first?</b>
          <p>A short guided tour with sample data. Nothing you do there is real or saved.</p>
        </div>
        <div className="tour-act">
          <span className="chip vio">{n} of {GUIDE.length} done</span>
          {next
            ? <button className="btn pri" onClick={() => go(next.href)}>{n ? 'Continue the tour' : 'Start the tour'} →</button>
            : <button className="btn" onClick={() => go(GUIDE[0].href)}>Take it again</button>}
        </div>
      </div>

      <div className="panel">
        <h2>Words to know</h2>
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 12px' }}>Anywhere in the app, a word with a dotted underline explains itself when you tap it.</p>
        <dl className="words words-grid">{Object.values(GLOSSARY).map(([w, d]) => <div key={w}><dt>{w}</dt><dd>{d}</dd></div>)}</dl>
      </div>

      <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 16 }}>Already know your way around? <Link href="/overview">Go to the overview →</Link></p>
      <Foot l="ILLUSTRATIVE WORKSPACE · SAMPLE PRODUCTION DATA" r="Not legal or tax advice · The state film office decides every claim" />
    </>
  );
}
