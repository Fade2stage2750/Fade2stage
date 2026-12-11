'use client';
import Link from 'next/link';
import { useStore, findBucket } from '@/components/Store';
import { FlashBanner, Foot, VCard } from '@/components/ui';
import { usd } from '@/lib/format';

export default function CameraCard() {
  const { S, update, toast } = useStore();
  const c = S.cam, rem = c.limit - c.spent, b = findBucket(S, 'camera'), fz = c.frozen;
  const hasFlash = S.flash && S.flash.view === 'camera-card';
  const freeze = () => {
    update(s => { s.cam.frozen = !s.cam.frozen; s.flash = null; });
    toast(!fz ? 'Camera card frozen. New purchases will be declined.' : 'Camera card unfrozen. Purchases enabled.');
  };
  return (
    <>
      <Link className="back" href="/cards">← Department cards</Link>
      <h1>Camera card</h1>
      <p className="sub">Alex Morgan · Virtual debit · Ending 4821 · Desert Bloom</p>
      {hasFlash ? <FlashBanner view="camera-card" /> : fz
        ? <div className="banner" style={{ background: 'var(--bad-bg)', color: 'var(--bad)' }}><div><b>Card frozen · purchases paused</b><p>New purchases are declined until you unfreeze. Records, limits and the linked bucket are unchanged.</p></div></div>
        : <div className="banner"><div><b>Card active · purchases enabled</b><p>Spending remains subject to the card limit, bucket balance, and Nevada compliance rules.</p></div></div>}
      <div className="two">
        <div className="panel">
          <h2 style={{ marginBottom: 16 }}>Spending allowance</h2>
          <div className="three">
            <div><small className="lbl">Remaining allowance</small><b style={{ display: 'block', fontSize: 26, color: fz ? 'var(--faint)' : 'var(--vio)', fontWeight: 600 }}>{usd(rem)}</b></div>
            <div><small className="lbl">Total card limit</small><b style={{ display: 'block', fontSize: 26, fontWeight: 600 }}>{usd(c.limit)}</b></div>
            <div><small className="lbl">Spent on this card</small><b style={{ display: 'block', fontSize: 26, fontWeight: 600 }}>{usd(c.spent)}</b></div>
          </div>
          <p style={{ fontSize: 11, color: 'var(--muted)', margin: '12px 0' }}>Remaining allowance is the card limit minus recorded spend. A frozen card cannot use this allowance.</p>
          <div style={{ display: 'flex', gap: 12, margin: '16px 0 20px', flexWrap: 'wrap' }}>
            <button className="btn" onClick={freeze}>{fz ? 'Unfreeze card' : 'Freeze card'}</button>
            <Link className="btn pri" href="/cards/camera/add-funds">+ Add funds</Link>
          </div>
          <div className="box">
            <b style={{ color: 'var(--ink)', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Linked department bucket</b>
            <div className="kv"><span>Department</span><b>Camera</b></div>
            <div className="kv"><span>Bucket allocation</span><b>{usd(b.alloc)}</b></div>
            <div className="kv"><span>Spent across the bucket</span><b>{usd(b.spent)}</b></div>
            <div className="kv"><span>Bucket available</span><b>{usd(b.alloc - b.spent)}</b></div>
            <p style={{ margin: '6px 0 0', fontSize: 11 }}>Card allowance is not a separate bank balance. Only completed production spending reduces the bucket balance.</p>
          </div>
          <h3>Recent card activity</h3>
          <div className="kv" style={{ alignItems: 'center' }}>
            <span style={{ color: 'var(--ink)' }}>Vegas Film Gear<small style={{ display: 'block', color: 'var(--muted)', fontSize: 11 }}>Today, 10:42 AM · Camera / 2700-18 Camera Rentals</small></span>
            <b>$4,850.00 &nbsp;<Link className="chip" href="/transactions/vfg">QE · 15%</Link></b>
          </div>
          <div className="note" style={{ marginTop: 14, padding: '14px 16px' }}><b style={{ fontSize: 13 }}>Freeze is reversible. Your records stay intact.</b><p style={{ fontSize: 11, margin: 0 }}>Use Unfreeze card to reopen spending. The card number, linked bucket, and existing limits stay the same.</p></div>
        </div>
        <div>
          <VCard kind="Camera · virtual debit" name="Alex Morgan" num="4821" right={fz ? 'Frozen' : 'Active'} />
          <div className="panel">
            <h2 style={{ fontSize: 16, marginBottom: 12 }}>Always-on safeguards</h2>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>• Purchases cannot exceed remaining card allowance.<br />• Camera bucket must have enough available budget.<br />• Nevada purchase checks stay on.<br />• Freezing blocks new purchases only.</p>
            <p style={{ fontSize: 11, color: 'var(--muted)', margin: '14px 0 0' }}>This workflow manages the existing Camera card. It does not change other department cards.</p>
          </div>
        </div>
      </div>
      <Foot l="INTERACTIVE SAMPLE · NOT CONNECTED TO A CARD ISSUER" />
    </>
  );
}
