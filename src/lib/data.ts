// Sample production data for Desert Bloom. Replace with a database later.
import { ACC, RULES, SECT, isExp, type Account, type VendorFacts } from './rules';

export const PRODUCTION_BUDGET = 2400000;

export type Bucket = { id: string; name: string; alloc: number; spent: number; cards: number; isNew?: boolean };
export type Tx = {
  id: string; m: string; when: string; last: string; dept: string; who: string; amt: number; acct: string;
  v: VendorFacts; exc?: boolean; // exc: the purchase that needs a review
};

export const TX: Tx[] = [
  { id: 'dlr', m: 'Desert Light Rentals', when: 'Today, 9:18 AM', last: '7290', dept: 'Grip & lighting', who: 'Sam Rivera', amt: 2340, acct: '2800-18', v: { nv: null, place: 'Las Vegas, NV' }, exc: true },
  { id: 'vfg', m: 'Vegas Film Gear', when: 'Today, 10:42 AM', last: '4821', dept: 'Camera', who: 'Alex Morgan', amt: 4850, acct: '2700-18', v: { nv: true, place: 'Las Vegas, NV' } },
  { id: 'ssc', m: 'Silver State Catering', when: 'Yesterday', last: '3156', dept: 'Locations', who: 'Taylor Chen', amt: 1275, acct: '3300-16', v: { nv: true, place: 'Henderson, NV' } },
  { id: 'mss', m: 'Mojave Set Supply', when: 'Yesterday', last: '5018', dept: 'Art department', who: 'Casey Brooks', amt: 865.5, acct: '2500-06', v: { nv: true, place: 'Las Vegas, NV' } },
  { id: 'pcg', m: 'Pacific Coast Grip Supply', when: 'Yesterday', last: '7290', dept: 'Grip & lighting', who: 'Sam Rivera', amt: 612.4, acct: '2900-18', v: { nv: false, place: 'Burbank, CA' } },
  { id: 'air', m: 'Airline booking · direct', when: 'Monday', last: '6032', dept: 'Travel & other', who: 'Jamie Patel', amt: 418, acct: '3900-02', v: { nv: false, agency: false, place: 'online' } },
  { id: 'pkt', m: 'Parking citation', when: 'Monday', last: '3156', dept: 'Locations', who: 'Taylor Chen', amt: 85, acct: '3500-22', v: { nv: true, place: 'Las Vegas, NV' } },
];

/** Existing cards: [cardholder, last 4, bucket, total limit]. */
export const BASE: [string, string, string, number][] = [
  ['Alex Morgan', '4821', 'camera', 15000], ['Sam Rivera', '7290', 'grip', 10000], ['Casey Brooks', '5018', 'art', 7500],
  ['Taylor Chen', '3156', 'loc', 5000], ['Jamie Patel', '6032', 'pay', 5000],
];

export const freshBuckets = (): Bucket[] => [
  { id: 'camera', name: 'Camera', alloc: 600000, spent: 386000, cards: 6 },
  { id: 'grip', name: 'Grip & lighting', alloc: 400000, spent: 258500, cards: 5 },
  { id: 'art', name: 'Art department', alloc: 500000, spent: 275000, cards: 5 },
  { id: 'loc', name: 'Locations', alloc: 300000, spent: 165000, cards: 4 },
  { id: 'pay', name: 'Travel & other', alloc: 600000, spent: 200000, cards: 4 },
];

/** Which Nevada schedule sections each department bucket can charge to (expense accounts only: labor isn't covered yet). */
const BSEC: Record<string, string[]> = { camera: ['2700'], grip: ['2800', '2900'], art: ['2200', '2300', '2500', '2600'], loc: ['3300'], pay: ['3500', '3900', '4000', '6000', '6100', '6200', '6300'] };

export function linesFor(bucket: Bucket): Account[] {
  let secs = BSEC[bucket.id];
  if (!secs) {
    const w = bucket.name.toUpperCase().split(/[^A-Z]+/).filter(s => s.length > 3);
    secs = Object.keys(SECT).filter(k => w.some(x => SECT[k].includes(x)));
    if (!secs.length) secs = Object.keys(SECT);
  }
  return RULES.map(r => ACC[r[0]]).filter(a => isExp(a) && secs.includes(a.code.slice(0, 4)));
}

export function defaultLine(bucket: Bucket): string {
  const l = linesFor(bucket);
  return (l.find(a => /Purchases\/Rentals|Rentals$/.test(a.d) && a.q) || l.find(a => a.q) || l[0])?.code || '';
}
