'use client';
// While the guide is on, a bar floating at the bottom shows what to do on this screen, and the way to the next step.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from './Store';
import { GUIDE } from '@/lib/guide';

export default function GuideBar({ view }: { view: string }) {
  const { S, update } = useStore();
  const router = useRouter();
  if (!S.guide || view === 'start') return null;
  const i = GUIDE.findIndex(g => g.views.includes(view) && !g.done(S)) >= 0
    ? GUIDE.findIndex(g => g.views.includes(view) && !g.done(S))
    : GUIDE.findIndex(g => g.views.includes(view));
  if (i < 0) return null;
  const step = GUIDE[i], done = step.done(S);
  const next = step.look ? GUIDE[i + 1] : GUIDE.find(g => !g.done(S));
  return (
    <>
    <div className="gb-space" aria-hidden="true" />
    <div className={'guidebar' + (done ? ' done' : '')} role="region" aria-label="Guide">
      <div>
        <span className="lbl">STEP {i + 1} OF {GUIDE.length}{done ? ' · DONE' : ''}</span>
        <b>{step.title}</b>
        <p>{done && !step.look ? (next ? 'Nice work. On to the next step when you’re ready.' : 'Nice work. That was the last step.') : step.todo}</p>
      </div>
      <div className="gb-act">
        {(done || step.look) && next && <button className="btn pri" onClick={() => router.push(next.href)}>Next: {next.title} →</button>}
        {done && !next && <Link className="btn pri" href="/start">Finish</Link>}
        <Link className="btn" href="/start">All steps</Link>
        <button className="gb-x" aria-label="Hide the guide" onClick={() => update(s => { s.guide = false; })}>×</button>
      </div>
    </div>
    </>
  );
}
