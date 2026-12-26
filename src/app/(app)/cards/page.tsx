'use client';
import Term from '@/components/Term';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore, cardCounts, findBucket, pendingCards, ncDefault } from '@/components/Store';
import { FlashBanner, Foot, Kpi, VCard, useDone } from '@/components/ui';
import { BASE } from '@/lib/data';
import { usd } from '@/lib/format';

export default function Cards() {
  const { S, update, toast } = useStore();
  const router = useRouter();
  const c = cardCounts(S), done = useDone('cards');
  const nb = S.lastNew ? findBucket(S, S.lastNew) : null, ready = nb && !pendingCards(S, nb.id);
  const last = S.issued[0], showPending = last && S.flash && S.flash.view === 'cards';
  const sel = S.flash && S.flash.view === 'cards';

  let side;
  if (showPending) {
    const b = findBucket(S, last.bucket), first = last.name.split(' ')[0];
    side = <>
      <VCard kind={`${b.name} · not active yet`} name={last.name} right="Debit" />
      <div className="note"><b style={{ fontSize: 17 }}>{first}’s card isn’t active yet.</b><p style={{ margin: 0 }}>{b.name} · {usd(last.limit)} total limit<br />{usd(last.per)} maximum per purchase<br />Left in budget: {usd(b.alloc - b.spent)}</p><Link className="btn pri" href="/buckets" style={{ marginTop: 14 }}>View {b.name} bucket →</Link></div>
      <div className="panel"><h2 style={{ fontSize: 21 }}>The card is not ready to spend yet.</h2><p style={{ fontSize: 13, color: 'var(--muted)', margin: '10px 0 0' }}>Card access remains pending until {first} completes activation. This prototype simulates the creation state; no real card or email is sent.</p></div>
    </>;
  } else if (ready && nb) {
    side = <>
      <VCard kind="Production spend" name="Desert Bloom" right="Debit" />
      <div className="note"><b style={{ fontSize: 17 }}>{nb.name} is ready for its first card.</b><p>The new budget has {usd(nb.alloc)} available and no cards assigned. Give someone a card to spend it.</p><Link className="btn pri" href="/cards/new" onClick={() => update(s => { s.nc = ncDefault(s, nb.id); })} style={{ marginTop: 8 }}>Issue {nb.name} card</Link></div>
      <div className="panel"><h2 style={{ fontSize: 21 }}>From issue to first purchase</h2><p style={{ fontSize: 13, color: 'var(--muted)', margin: '10px 0 0' }}>1. Choose a cardholder and budget.<br />2. Set total and per-purchase limits.<br />3. Review the setup and issue the card.<br /><br />New cards remain pending until the cardholder completes activation.</p></div>
    </>;
  } else {
    side = <>
      <VCard kind="Camera · virtual debit" name="Alex Morgan" num="4821" right={S.cam.frozen ? 'Frozen' : 'Active'} />
      <div className="panel"><h2 style={{ fontSize: 21 }}>Camera purchases, under control.</h2><p style={{ fontSize: 13, color: 'var(--muted)', margin: '10px 0 16px' }}>Pause purchases instantly, reopen spending, or increase the card allowance without changing your production budget.</p><Link className="btn pri" href="/cards/camera">Open Camera card</Link></div>
    </>;
  }

  return (
    <>
      <div className="head">
        <div><h1>Department cards</h1><p className="sub">Put spending power in the right hands—with department-level control. Open a card to manage it.</p></div>
        {done || <Link className="btn pri" href="/cards/new">+ Issue card</Link>}
      </div>
      <FlashBanner view="cards" />
      <div className="kpis">
        <Kpi l="Total cards" v={c.total} s={`Across ${S.buckets.length} departments`} />
        <Kpi l="Active" v={c.active} s="Ready for production purchases" />
        <Kpi l="Pending activation" v={c.pending} s="Awaiting cardholder activation" />
        <Kpi l="Frozen" v={c.frozen} s="Spending temporarily paused" />
      </div>
      <div className="two wide">
        <div className="panel">
          <div className="ph"><h2>Production cards</h2><span className="lbl">DESERT BLOOM · USD</span></div>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '-4px 0 16px' }}>Cards spend from their department’s budget. Card limits don’t add money to the production.</p>
          <div className="scroll"><table className="stack"><thead><tr><th>CARDHOLDER / CARD</th><th><Term k="bucket">BUCKET</Term></th><th>TOTAL CARD LIMIT</th><th>STATUS</th></tr></thead><tbody>
            {S.issued.map((ic, i) => (
              <tr key={'i' + i} className={sel && i === 0 ? 'sel' : undefined}>
                <td>{ic.name}<small>Virtual · {ic.nick} · {ic.acct}</small></td>
                <td style={{ color: 'var(--muted)' }}>{findBucket(S, ic.bucket).name}</td>
                <td>{usd(ic.limit)}</td>
                <td><span className="chip warn">Not active yet</span></td>
              </tr>
            ))}
            {BASE.map(r => {
              const cam = r[2] === 'camera', fz = cam && S.cam.frozen;
              return (
                <tr key={r[1]} className={'click' + (cam ? ' sel' : '')} onClick={() => cam ? router.push('/cards/camera') : toast('Only Alex Morgan’s Camera card opens in this prototype')}>
                  <td>{cam ? <Link href="/cards/camera">{r[0]} →</Link> : r[0]}<small>Virtual · •• {r[1]}</small></td>
                  <td style={{ color: 'var(--muted)' }}>{findBucket(S, r[2]).name}</td>
                  <td>{usd(cam ? S.cam.limit : r[3])}</td>
                  <td><span className={'chip' + (fz ? ' bad' : '')}>{fz ? 'Frozen' : 'Active'}</span></td>
                </tr>
              );
            })}
          </tbody></table></div>
          <div className="row" style={{ marginTop: 14, fontSize: 13 }}><span className="m">Showing {5 + S.issued.length} of {c.total} production cards</span><span className="m">Sample card register</span></div>
        </div>
        <div>{side}</div>
      </div>
      <div className="note" style={{ marginTop: 24 }}><b>One card. A clear paper trail.</b><p style={{ margin: 0 }}>Every purchase keeps its production, department and budget code. The state’s incentive rules check it automatically.</p></div>
      <Foot l="ILLUSTRATIVE WORKSPACE · SAMPLE CARDS · NOT LIVE ISSUANCE" />
    </>
  );
}
