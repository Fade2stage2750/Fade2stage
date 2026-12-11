'use client';
import Link from 'next/link';
import { Foot } from '@/components/ui';

export default function Reports() {
  return (
    <>
      <h1>Reports &amp; exports</h1>
      <p className="sub">Audit-ready exports for your production.</p>
      <div className="panel" style={{ textAlign: 'center', padding: '56px 24px' }}>
        <h2>This screen isn’t in the Figma file yet</h2>
        <p style={{ color: 'var(--muted)', margin: '8px 0 20px' }}>The clickable flows cover the overview, buckets, cards and transactions.</p>
        <Link className="btn pri" href="/">Back to overview</Link>
      </div>
      <Foot l="INTERACTIVE SAMPLE" />
    </>
  );
}
