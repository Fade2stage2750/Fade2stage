'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/Store';
import { Foot } from '@/components/ui';
import { GUIDE, guideProgress } from '@/lib/guide';
import { GLOSSARY } from '@/lib/glossary';

export default function Start() {
  const { S, update } = useStore();
  const router = useRouter();
  const n = guideProgress(S);
  const next = GUIDE.find(g => !g.done(S));
  const go = (href: string) => { update(s => { s.guide = true; }); router.push(href); };
  return (
    <>
      <h1>Start here</h1>
      <p className="sub">Fade2stage in one minute, then a short walk through the main job. No experience needed.</p>
      <div className="three intro">
        <div className="panel"><span className="lbl">THE PROBLEM</span><p>When a film shoots in Nevada, the state gives back part of what it spends there, but only for some purchases. Sorting out which ones usually happens months later, from piles of receipts.</p></div>
        <div className="panel"><span className="lbl">WHAT FADE2STAGE DOES</span><p>Each department gets a budget and company cards. Every card purchase is checked against Nevada’s rules the moment it happens, so you always know what counts.</p></div>
        <div className="panel"><span className="lbl">WHO IT’S FOR</span><p>Line producers and unit managers who run the money, and anyone new to production who is learning how it works.</p></div>
      </div>
      <div className="two wide">
        <div className="panel">
          <div className="ph">
            <div><h2>Try the main job</h2><p>Five short steps with sample data. Nothing you do here is real or saved.</p></div>
            <span className="chip vio">{n} of {GUIDE.length} done</span>
          </div>
          <ol className="guide-steps">
            {GUIDE.map((g, i) => {
              const done = g.done(S);
              return (
                <li key={g.href} className={done ? 'done' : ''}>
                  <span className="num" aria-hidden="true">{done ? '✓' : i + 1}</span>
                  <div><b>{g.title}{done && <span className="sr"> (done)</span>}</b><p>{g.why}</p></div>
                  <button className="btn" onClick={() => go(g.href)}>{done ? 'Again' : 'Go'}</button>
                </li>
              );
            })}
          </ol>
          {next
            ? <button className="btn pri" onClick={() => go(next.href)}>{n ? 'Continue the guide' : 'Start the guide'} →</button>
            : <div className="note ok"><b>You’ve done the main job</b><p>That’s the heart of Fade2stage: budgets, cards, and purchases checked as they happen. Explore anything else from the menu.</p></div>}
        </div>
        <div className="panel">
          <h2>Words to know</h2>
          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '4px 0 12px' }}>Anywhere in the app, a word with a dotted underline explains itself when you tap it.</p>
          <dl className="words">{Object.values(GLOSSARY).map(([w, d]) => <div key={w}><dt>{w}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </div>
      <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 16 }}>Already know your way around? <Link href="/">Go to the overview →</Link></p>
      <Foot l="ILLUSTRATIVE WORKSPACE · SAMPLE PRODUCTION DATA" r="Not legal or tax advice · Film Nevada decides every claim" />
    </>
  );
}
