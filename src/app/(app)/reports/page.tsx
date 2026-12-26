'use client';
import Link from 'next/link';
import { Foot } from '@/components/ui';

export default function Reports() {
  return (
    <>
      <h1>Reports</h1>
      <p className="sub">Records ready for the state’s check.</p>
      <div className="panel" style={{ textAlign: 'center', padding: '56px 24px' }}>
        <h2>This screen isn’t in the Figma file yet</h2>
        <p style={{ color: 'var(--muted)', margin: '8px 0 20px' }}>The clickable screens cover the overview, budgets, cards and purchases.</p>
        <Link className="btn pri" href="/overview">Back to overview</Link>
      </div>
      <Foot l="INTERACTIVE SAMPLE" />
    </>
  );
}
