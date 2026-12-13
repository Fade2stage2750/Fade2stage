'use client';
import Term from '@/components/Term';
// Vendors: a preview of the Nevada business register planned for a later version.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/Store';
import { Foot, Kpi, txHref } from '@/components/ui';
import { TX } from '@/lib/data';
import { usd } from '@/lib/format';

const Criteria = ({ cr }: { cr: (boolean | null)[] }) => (
  <>{['NV location', 'FTE employee', 'Registered'].map((l, i) => (
    <span key={l} style={{ whiteSpace: 'nowrap', color: cr[i] === true ? 'var(--ok)' : cr[i] === false ? 'var(--bad)' : 'var(--faint)', marginRight: 8 }}>
      {cr[i] === true ? '✓' : cr[i] === false ? '✗' : '?'} {l}
    </span>
  ))}</>
);

export default function Vendors() {
  const { S, toast } = useStore();
  const router = useRouter();
  const q = S.exc.queued;
  const ven = [...new Map(TX.map(x => [x.m, x])).values()].map(x => {
    const spend = TX.filter(t => t.m === x.m).reduce((a, t) => a + t.amt, 0);
    const st = x.exc
      ? (q ? ['vio', 'Pending review', 'Receipt sent · awaiting reviewer'] : ['warn', 'Not confirmed', S.rc[x.id] ? 'Receipt attached · not yet sent' : 'Receipt needed for review'])
      : x.v.nv ? ['', 'Confirmed at review', 'From receipt and vendor details'] : ['grey', 'Not a Nevada business', x.v.agency === false ? 'Direct airline booking, not a Nevada travel agency' : 'Out-of-state vendor'];
    const cr = x.exc ? [S.exc.loc || null, S.exc.fte || null, S.exc.reg || null] : x.v.nv ? [true, true, true] : [false, null, null];
    return { x, spend, st, cr };
  });
  const ver = ven.filter(v => v.st[1].startsWith('Confirmed')).length, open = ven.filter(v => v.st[0] === 'warn' || v.st[0] === 'vio').length, out = ven.filter(v => v.st[0] === 'grey').length;
  return (
    <>
      <div className="head">
        <div>
          <h1 style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>Vendors <span className="chip vio" style={{ fontSize: 12 }}>Coming later</span></h1>
          <p className="sub">Every QE purchase needs a <Term k="vendor">vendor</Term> that meets the <Term k="nv-business">Nevada business</Term> definition. This screen previews the vendor register planned for a later version.</p>
        </div>
        <button className="btn" onClick={() => toast('Vendor verification is planned for a later version')}>+ Add vendor</button>
      </div>
      <div className="banner vio"><div><b style={{ fontSize: 14 }}>Preview · vendor verification comes in a later version</b><p>For now, Fade2stage doesn’t verify vendors. A reviewer decides each purchase from its receipt. The statuses below show what reviewers have confirmed so far.</p></div></div>
      <div className="kpis">
        <Kpi l="Vendors seen on cards" v={ven.length} s="From recent Desert Bloom purchases" />
        <Kpi l="Confirmed at review" v={ver} s="Purchases tag QE at 15%" hl />
        <Kpi l="Not confirmed yet" v={open} s={q ? '1 sent for review' : 'Purchases held as needs review'} />
        <Kpi l="Out of state" v={out} s="Purchases tag NQ at 0%" />
      </div>
      <div className="two wide">
        <div className="panel">
          <div className="ph"><h2>Vendor register</h2><span className="lbl">DESERT BLOOM · SAMPLE</span></div>
          <div className="scroll"><table className="stack"><thead><tr><th>VENDOR</th><th>LOCATION</th><th>NEVADA STATUS</th><th className="num">CARD SPEND</th></tr></thead><tbody>
            {ven.map(({ x, spend, st, cr }) => (
              <tr key={x.id} className={'click' + (st[0] === 'warn' ? ' sel' : '')} onClick={e => { if (!(e.target as HTMLElement).closest('a')) router.push(txHref(x)); }}>
                <td><Link href={txHref(x)}>{x.m} →</Link><small>{x.dept}</small></td>
                <td style={{ color: 'var(--muted)' }}>{x.v.place}</td>
                <td><span className={'chip ' + st[0]}>{st[1]}</span><small>{st[2]}</small><small style={{ marginTop: 4 }}><Criteria cr={cr} /></small></td>
                <td className="num">{usd(spend, 2)}</td>
              </tr>
            ))}
          </tbody></table></div>
          <p style={{ fontSize: 11, color: 'var(--muted)', margin: '12px 0 0' }}>A parking citation counts as a Nevada vendor, but its account (3500-22 Parking Tickets) never qualifies, so it stays NQ.</p>
        </div>
        <div>
          <div className="note">
            <b style={{ fontSize: 17 }}>The vendor decides the tag.</b>
            <p>For card purchases, the Nevada schedule turns almost entirely on one question: does the vendor meet the definition of a Nevada business?</p>
            <p><b style={{ display: 'inline', fontSize: 13, margin: 0 }}>Planned:</b> verify a vendor once and every later purchase from them tags QE automatically.</p>
            <p><b style={{ display: 'inline', fontSize: 13, margin: 0 }}>Today:</b> a reviewer decides from each purchase’s receipt.</p>
          </div>
          <div className="panel">
            <h2 style={{ fontSize: 15, marginBottom: 10 }}>What a vendor record will need</h2>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>
              <b style={{ color: 'var(--ink)', fontWeight: 500 }}>Nevada business, per NRS 360.7583 (all three):</b><br />• A physical location in Nevada<br />• At least one full-time equivalent employee in Nevada<br />• Registered to transact business in Nevada<br /><br />
              <b style={{ color: 'var(--ink)', fontWeight: 500 }}>Also, depending on the purchase:</b><br />• For travel: booked through a Nevada travel agency<br />• For insurance: bought through a Nevada insurance agency<br />• For rentals and purchases: whether property is passed through from out of state
            </p>
          </div>
        </div>
      </div>
      <Foot l="INTERACTIVE SAMPLE · SAMPLE VENDOR RECORDS" />
    </>
  );
}
