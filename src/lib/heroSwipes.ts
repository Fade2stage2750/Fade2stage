// The three sample purchases on the home page. The sample shoot is in Nye County, so Nevada's 15% base and its
// 5% rural bonus both apply. The rural bonus needs most filming days to be outside Clark County (Las Vegas).
export const BASE = 15, RURAL = 5;
export type Swipe = { id: string; tab: string; seller: string; amount: number; ok: boolean; checks: [passed: boolean, text: string][] };

export const SWIPES: Swipe[] = [
  { id: 'grip', tab: 'Grip truck', seller: 'Las Vegas Grip Truck', amount: 3100, ok: true, checks: [[true, 'NV Residency Verified'], [true, 'W-9 Collected']] },
  { id: 'lease', tab: 'Location', seller: 'Rural NV Location Lease', amount: 5000, ok: true, checks: [[true, 'NV Residency Verified'], [true, 'W-9 Collected']] },
  { id: 'food', tab: 'Catering', seller: 'Out-of-State Catering', amount: 1200, ok: false, checks: [[false, 'Not a Nevada business'], [true, 'W-9 Collected']] },
];
export const creditFor = (s: Swipe) => (s.ok ? Math.round(s.amount * (BASE + RURAL)) / 100 : 0);
