// The Desert Bloom debit card shown on the home, sign-up and state pages. With a cap, it shows the limit too.
import { LogoMark } from './Logo';

export default function DebitCard({ dept = 'Art Dept', last4 = '4821', cap }: { dept?: string; last4?: string; cap?: string }) {
  return (
    <div className="vcard dcard" role="img" aria-label={`Sample Fade2stage debit card for the Desert Bloom ${dept} department, ending ${last4}${cap ? `, ${cap} cap` : ''}`}>
      <div className="w"><LogoMark />Fade2stage</div>
      <div className="chipset" />
      {cap
        ? <div className="k">PRODUCTION: DESERT BLOOM<br />{dept.toUpperCase()} • {cap} CAP</div>
        : <div className="k">DESERT BLOOM · {dept.toUpperCase()}</div>}
      <div className="n">•••• {last4}</div>
      <div className="visa">VISA<small>Commercial</small></div>
    </div>
  );
}
