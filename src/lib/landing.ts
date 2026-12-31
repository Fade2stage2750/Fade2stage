// The sample purchases and departments on the home page. Everything here is a simulation: no real vendors or money.
/** Nevada's base transferable tax credit. */
export const BASE = 15;
export type Flag = 'green' | 'yellow' | 'red';
export type Swipe = { id: string; seller: string; amount: number; flag: Flag; note: string };

export const SWIPES: Swipe[] = [
  { id: 'grip', seller: 'Vegas Grip & Lighting Rental', amount: 2400, flag: 'green', note: 'Nevada vendor with a W-9 on file. It counts toward the credit.' },
  { id: 'diner', seller: 'Desert Diner Craft Services', amount: 485, flag: 'yellow', note: 'It may count once you have the receipt and confirm the diner is a Nevada business.' },
  { id: 'props', seller: 'Out-of-State Online Prop Order', amount: 620, flag: 'red', note: 'Bought outside Nevada, so it is kept out of the credit math.' },
];

export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const creditOn = (amount: number) => (amount * BASE) / 100;
/** A yellow purchase turns green once its receipt is in and the vendor is confirmed. */
export const flagOf = (s: Swipe, fixed: boolean): Flag => (s.flag === 'yellow' && fixed ? 'green' : s.flag);
export const badgeOf = (s: Swipe, fixed: boolean) => ({
  green: `Qualified Local Spend • ${s.flag === 'yellow' ? 'Vendor Confirmed' : 'W-9 Verified'} • +${usd(creditOn(s.amount))} Est. Credit`,
  yellow: 'Needs Review • Receipt and Nevada Vendor Check Missing',
  red: 'Non-Qualified Vendor • Excluded from Credit',
})[flagOf(s, fixed)];

/** The spend meter: how much of what was swiped is ready for audit, waiting on review, or left out. */
export function meter(swiped: string[], fixed: boolean) {
  const sum = { green: 0, yellow: 0, red: 0 };
  for (const s of SWIPES) if (swiped.includes(s.id)) sum[flagOf(s, fixed)] += s.amount;
  const total = sum.green + sum.yellow + sum.red;
  return { ...sum, total, credit: creditOn(sum.green), ready: total ? Math.round((sum.green / total) * 100) : 0 };
}

export type Dept = { id: string; name: string; last4: string; cap: number; max: number; spent: number; vendor: string; city: string; item: string; amount: number; w9: boolean };
export const DEPTS: Dept[] = [
  { id: 'art', name: 'Art Dept', last4: '4821', cap: 15000, max: 25000, spent: 8240, vendor: 'Mojave Prop House', city: 'Las Vegas, NV', item: 'Set dressing rental', amount: 1180, w9: true },
  { id: 'locations', name: 'Locations', last4: '7306', cap: 20000, max: 30000, spent: 11500, vendor: 'Red Mesa Ranch', city: 'Pahrump, NV', item: 'Location fee, 2 days', amount: 3000, w9: false },
  { id: 'grip', name: 'Grip & Electric', last4: '1958', cap: 18000, max: 30000, spent: 9600, vendor: 'Vegas Grip & Lighting', city: 'Las Vegas, NV', item: 'Lighting package', amount: 2400, w9: true },
  { id: 'wardrobe', name: 'Wardrobe', last4: '6642', cap: 8000, max: 15000, spent: 3150, vendor: 'Second Act Vintage', city: 'Reno, NV', item: 'Period costumes', amount: 640, w9: false },
  { id: 'transpo', name: 'Transpo', last4: '3075', cap: 12000, max: 20000, spent: 6420, vendor: 'Silver State Truck Rental', city: 'Henderson, NV', item: '5-ton truck, 1 week', amount: 1350, w9: true },
];
/** What the card would do with the department's next purchase. */
export const decide = (d: Dept, cap: number, frozen: boolean): 'frozen' | 'over' | 'ok' => (frozen ? 'frozen' : d.spent + d.amount > cap ? 'over' : 'ok');
