// Sample purchases for the home page. The rules engine gives each answer; only the plain-language reasons are written here.
import type { SpendRow } from '@/components/SpendDemo';
import { TX } from './data';
import { usd } from './format';
import { check } from './rules';

const PICKS: [id: string, what: string, why: string][] = [
  ['vfg', 'Camera rental', 'The seller is a Nevada business, so the state could give back 15% of this rental.'],
  ['dlr', 'Lighting package', 'The address is in Las Vegas, but nobody has confirmed the seller meets Nevada’s rules yet. A person checks it before it’s counted.'],
  ['pcg', 'Grip supplies', 'The seller is in Burbank, California. The purchase is fine to make, but it earns nothing back from Nevada.'],
  ['air', 'Flight booked with the airline', 'In Nevada, flights count only when they’re bought through a Nevada travel agency.'],
];

export const spendRows = (): SpendRow[] => PICKS.map(([id, what, why]) => {
  const x = TX.find((t) => t.id === id)!, r = check(x);
  return {
    id, what, why, seller: x.m, amount: usd(x.amt, 2),
    tone: r.tag === 'QE' ? '' : r.tag === 'NQ' ? 'bad' : 'warn',
    answer: r.tag === 'QE' ? 'Qualifies' : r.tag === 'NQ' ? 'Does not qualify' : 'Needs review',
    back: r.tag === 'QE' ? `${usd(r.credit, 2)} estimated credit` : r.tag === 'NQ' ? 'No credit for this one' : `Up to ${usd(x.amt * 0.15, 2)} if it’s approved`,
  };
});
