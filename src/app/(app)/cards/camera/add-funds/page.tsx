'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore, findBucket } from '@/components/Store';
import { Foot } from '@/components/ui';
import { usd } from '@/lib/format';

export default function AddFunds() {
  const { S, update } = useStore();
  const router = useRouter();
  const c = S.cam, a = S.addAmt, b = findBucket(S, 'camera'), avail = b.alloc - b.spent, newRem = c.limit + a - c.spent, over = newRem > avail;
  const confirm = () => {
    update(s => {
      const old = s.cam.limit;
      s.cam.limit += s.addAmt;
      s.flash = { view: 'camera-card', title: `Allowance increased by ${usd(s.addAmt)}`, text: `Total card limit ${usd(old)} → ${usd(s.cam.limit)}. Camera bucket allocation is unchanged.` };
    });
    router.push('/cards/camera');
  };
  return (
    <>
      <Link className="back" href="/cards/camera">← Camera card</Link>
      <h1>Add funds to card</h1>
      <p className="sub">Increase Alex Morgan’s spending allowance within the Camera bucket.</p>
      <div className="banner vio"><div><b style={{ fontSize: 13 }}>Interactive sample · choose an amount below</b><p style={{ fontSize: 11 }}>This increases the total card limit. It is not a bank transfer, new deposit, or separate card balance.</p></div></div>
      <div className="two">
        <div className="panel">
          <h3 style={{ marginTop: 0 }}>01 &nbsp;Choose an allowance increase</h3>
          <div className="presets">
            {[1000, 2500, 5000].map(v => <button key={v} className={v === a ? 'on' : ''} aria-pressed={v === a} onClick={() => update(s => { s.addAmt = v; })}>+ {usd(v)}</button>)}
          </div>
          <div className="amt"><small>AMOUNT TO ADD · USD</small><b>{usd(a)}</b></div>
          <p style={{ fontSize: 11, color: 'var(--muted)', margin: '12px 0' }}>Preset amounts let you test the workflow. Typed amounts would be part of the app implementation.</p>
          <h3>02 &nbsp;Review the new limit</h3>
          <div className="kv"><span>Current card limit</span><b>{usd(c.limit)}</b></div>
          <div className="kv"><span>Allowance to add</span><b>{usd(a)}</b></div>
          <div className="kv"><span>New total card limit</span><b>{usd(c.limit + a)}</b></div>
          <div className="kv"><span>Recorded spend</span><b>{usd(c.spent)}</b></div>
          <div className="kv"><span>New remaining allowance</span><b>{usd(newRem)}</b></div>
          <div className="box" style={{ marginTop: 12 }}>
            <b style={{ color: 'var(--ink)', fontSize: 13, fontWeight: 600 }}>Budget source · Camera</b>
            <div className="kv"><span>Available in linked bucket</span><b>{usd(avail)}</b></div>
            <p style={{ margin: 0, fontSize: 11 }}>The new remaining allowance cannot exceed the bucket’s available budget. Issued allowances are not reserved funds, so purchases still check the live bucket balance.</p>
          </div>
          {over && <p className="f"><span className="err">This would exceed the Camera bucket’s available budget.</span></p>}
          <div className="actions"><Link className="btn" href="/cards/camera">Cancel</Link><button className="btn pri" onClick={confirm} disabled={over}>Confirm addition</button></div>
        </div>
        <div>
          <div className="panel">
            <h2 style={{ marginBottom: 12 }}>Camera purchases</h2>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 8px' }}>Alex Morgan · Virtual debit · •• 4821</p>
            <div className="kv"><span>Card status</span><b>{c.frozen ? 'Frozen' : 'Active'}</b></div>
            <div className="kv"><span>Department</span><b>Camera</b></div>
            <div className="kv"><span>Production</span><b>Desert Bloom</b></div>
          </div>
          <div className="note ok"><b style={{ fontSize: 16 }}>Your production budget stays the same.</b><p>Camera bucket allocation remains {usd(b.alloc)} and its available budget stays {usd(avail)} until more spending happens.</p><p style={{ fontSize: 11 }}>This action only changes the selected card’s spending allowance. Other cards are unchanged.</p></div>
        </div>
      </div>
      <Foot l="INTERACTIVE SAMPLE · NO REAL FUNDS MOVE" />
    </>
  );
}
