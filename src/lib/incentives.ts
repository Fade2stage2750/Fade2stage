// Which states offer a film incentive, for the map on /incentives. Checked December 2026 against the National Conference of
// State Legislatures, Wrapbook (April and October 2026) and ProductionInsure (November 2026). Programs change every year,
// so check again before relying on it. Any state not listed as LIVE or NONE has an active statewide program.
import { STATE_SHAPES } from './usMap';

export type Status = 'live' | 'soon' | 'none';
const LIVE = ['NV'];
const NONE = ['AK', 'FL', 'ID', 'IA', 'KS', 'MI', 'MT', 'NH', 'ND', 'SD', 'VT', 'WY'];

export const statusOf = (code: string): Status => (LIVE.includes(code) ? 'live' : NONE.includes(code) ? 'none' : 'soon');
export const stateName = (code: string) => STATE_SHAPES.find(([c]) => c === code)?.[1];

/** Grey states where "no incentive" needs a little more explaining. */
const NOTES: Record<string, string> = {
  FL: 'Florida currently does not offer a state film production tax incentive. It does have a sales tax exemption, and some counties run their own programs.',
  IA: 'Iowa currently does not offer a film production tax incentive to new productions. Its small pilot program has given out all its money.',
  MT: 'Montana currently does not offer a film production tax incentive to new productions. Its program is out of money and isn’t taking applications.',
};
export const noneText = (code: string) => NOTES[code] ?? `${stateName(code)} currently does not offer a state film production tax incentive.`;

export const MAX_EMAIL = 254;
/** What's wrong with a waitlist entry, or null if it's fine. Only states marked "coming soon" have a waitlist. */
export function checkWaitlist(code: string, email: string): string | null {
  if (statusOf(code) !== 'soon' || !stateName(code)) return 'Pick a state from the map first.';
  const e = email.trim();
  if (e.length > MAX_EMAIL || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return 'Enter a valid email, like you@company.com.';
  return null;
}
