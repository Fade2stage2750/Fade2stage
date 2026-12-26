// The Desert Bloom debit card shown on the home and sign-up pages.
import { LogoMark } from './Logo';

export default function DebitCard() {
  return (
    <div className="vcard dcard" role="img" aria-label="Sample Fade2stage debit card for the Desert Bloom art department, ending 4821">
      <div className="w"><LogoMark />Fade2stage</div>
      <div className="chipset" />
      <div className="k">DESERT BLOOM · ART DEPT</div>
      <div className="n">•••• 4821</div>
      <div className="visa">VISA<small>Commercial</small></div>
    </div>
  );
}
