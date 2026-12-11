'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { useStore, findBucket, pendingCards, ncDefault, type NewCardForm } from '@/components/Store';
import { Foot, VCard } from '@/components/ui';
import { defaultLine, linesFor } from '@/lib/data';
import { ACC, lineHint, tagTxt } from '@/lib/rules';
import { usd } from '@/lib/format';

export default function NewCard() {
  const { S, update } = useStore();
  const router = useRouter();
  // Start the form the first time this screen opens: the newest bucket without a card, otherwise Camera.
  if (!S.nc) S.nc = ncDefault(S, S.lastNew && !pendingCards(S, S.lastNew) ? S.lastNew : 'camera');
  const NC = S.nc, b = findBucket(S, NC.bucket), e = S.err, avail = b.alloc - b.spent;

  const set = (k: keyof NewCardForm, v: string) => update(s => {
    const nc = s.nc!;
    if (k === 'bucket') {
      const nb = findBucket(s, v);
      nc.bucket = v; nc.acct = defaultLine(nb);
      if (/ purchases$/.test(nc.nick)) nc.nick = nb.name + ' purchases';
    } else nc[k] = k === 'limit' || k === 'per' ? v.replace(/[^0-9.]/g, '') : v;
    s.err = {};
  });

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const err: Record<string, string> = {}, lim = +NC.limit, per = +NC.per;
    if (!NC.name.trim()) err.name = 'Enter the cardholder’s name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(NC.email.trim())) err.email = 'Enter a valid email address.';
    if (!NC.nick.trim()) err.nick = 'Give the card a nickname.';
    if (!(lim > 0)) err.limit = 'Enter a limit above $0.'; else if (lim > avail) err.limit = `Above the ${b.name} bucket’s ${usd(avail)} available.`;
    if (!(per > 0)) err.per = 'Enter a limit above $0.'; else if (per > lim) err.per = 'Can’t be more than the total card limit.';
    if (Object.keys(err).length) { update(s => { s.err = err; }); return; }
    const name = NC.name.trim();
    update(s => {
      s.issued.unshift({ name, email: NC.email.trim(), nick: NC.nick.trim(), bucket: b.id, acct: NC.acct, limit: lim, per });
      s.flash = { view: 'cards', title: `${b.name} card created · pending activation`, text: `${name} · ${usd(lim)} total limit · ${usd(per)} per purchase. Spending stays off until activation.`, chip: 'Card created' };
      s.bucketFlash = { id: b.id, name };
    });
    router.push('/cards');
  };

  const acc = ACC[NC.acct];
  return (
    <>
      <Link className="back" href="/cards">← Department cards</Link>
      <h1>Issue department card</h1>
      <p className="sub">Connect a cardholder to a bucket, set limits, and review before issuing.</p>
      <div className="two">
        <form className="panel" noValidate onSubmit={submit}>
          <div className="ex">PROTOTYPE EXAMPLE · No real card is issued and no invitation is sent.</div>
          <h3 style={{ marginTop: 0 }}>01 &nbsp;Who is this card for?</h3>
          <div className="g2">
            <div className="f"><label htmlFor="cn">Cardholder name *</label><input id="cn" value={NC.name} onChange={ev => set('name', ev.target.value)} autoComplete="off" />{e.name && <div className="err">{e.name}</div>}</div>
            <div className="f"><label htmlFor="ce">Email address *</label><input id="ce" type="email" value={NC.email} onChange={ev => set('email', ev.target.value)} autoComplete="off" />{e.email && <div className="err">{e.email}</div>}</div>
          </div>
          <div className="f"><label htmlFor="ck">Card nickname *</label><input id="ck" value={NC.nick} onChange={ev => set('nick', ev.target.value)} /><div className={e.nick ? 'err' : 'h'}>{e.nick || 'A recognizable name for this card in your production records.'}</div></div>
          <h3>02 &nbsp;Link a department bucket</h3>
          <div className="f"><label htmlFor="cb">Department bucket *</label>
            <select id="cb" value={b.id} onChange={ev => set('bucket', ev.target.value)}>
              {S.buckets.map(x => <option key={x.id} value={x.id}>{x.name} · {usd(x.alloc - x.spent)} available</option>)}
            </select>
          </div>
          <div className="f"><label htmlFor="ca">Nevada budget line *</label>
            <select id="ca" value={NC.acct} onChange={ev => set('acct', ev.target.value)}>
              {linesFor(b).map(a => <option key={a.code} value={a.code}>{a.code} {a.d}{a.q ? '' : ' · never qualifies'}</option>)}
            </select>
            <div className="h">{lineHint(acc)} Every purchase on this card is checked against this line.</div>
          </div>
          <div className="box" style={{ marginBottom: 8 }}><b style={{ color: 'var(--vio)', fontSize: 10, marginRight: 8 }}>VIRTUAL CARD</b>Digital card access after cardholder activation. No physical card will be ordered.</div>
          <h3>03 &nbsp;Set spending limits</h3>
          <div className="g2">
            <div className="f"><label htmlFor="cl">Total card limit *</label><div className="money"><input id="cl" inputMode="decimal" value={NC.limit} onChange={ev => set('limit', ev.target.value)} /></div><div className={e.limit ? 'err' : 'h'}>{e.limit || 'Lifetime limit · no automatic reset'}</div></div>
            <div className="f"><label htmlFor="cp">Per-purchase limit *</label><div className="money"><input id="cp" inputMode="decimal" value={NC.per} onChange={ev => set('per', ev.target.value)} /></div><div className={e.per ? 'err' : 'h'}>{e.per || 'Each purchase must stay within this limit.'}</div></div>
          </div>
          <div className="box"><ul className="check" style={{ margin: 0 }}><li style={{ fontSize: 11 }}>Purchases stop at the card limit or the bucket’s available balance.</li><li style={{ fontSize: 11 }}>Nevada compliance checks apply to every purchase.</li></ul></div>
          <div className="actions"><Link className="btn" href="/cards">Cancel</Link><button className="btn pri" type="submit">Issue virtual card</button></div>
        </form>
        <div>
          <VCard kind={`${b.name} · virtual debit`} name={NC.name || 'Cardholder'} right="Preview" />
          <div className="panel">
            <h2 style={{ marginBottom: 12 }}>Review card setup</h2>
            <div className="kv"><span>Production</span><b>Desert Bloom</b></div>
            <div className="kv"><span>Department bucket</span><b>{b.name}</b></div>
            <div className="kv"><span>Nevada budget line</span><b>{acc ? `${NC.acct} ${acc.d}` : '—'}</b></div>
            <div className="kv"><span>Nevada tag</span><b>{acc ? tagTxt(acc) : '—'}</b></div>
            <div className="kv"><span>Total card limit</span><b>{usd(+NC.limit || 0)}</b></div>
            <div className="kv"><span>Per purchase</span><b>{usd(+NC.per || 0)}</b></div>
            <div className="kv"><span>Initial status</span><b>Pending activation</b></div>
            <div className="note ok" style={{ marginTop: 12, padding: 14 }}><b style={{ fontSize: 13 }}>Bucket balance stays at {usd(avail)}</b><p style={{ fontSize: 11, margin: 0 }}>Issuing a card does not move or reserve funds. Only completed spending reduces the available balance.</p></div>
          </div>
          <div className="note"><b>Activation comes before spending.</b><p>The card starts as pending activation. The cardholder must complete activation before purchases are enabled.</p></div>
        </div>
      </div>
      <Foot l="ILLUSTRATIVE WORKSPACE · PREFILLED CARD-ISSUING EXAMPLE" />
    </>
  );
}
