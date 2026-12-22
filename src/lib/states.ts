// The states someone can pick after logging in. Each state has its own film incentive. Nevada's rules are written
// into the app; a state with rulesReady: false can be picked, but its rules aren't added yet, so the sample
// production keeps running on Nevada's rules. To offer another state, add it here.
// Plain data with no browser or server code, so the proxy, server actions and screens can all use it.

export type StateCode = 'NV' | 'TX';

export type FilmState = {
  code: StateCode;
  name: string;
  /** One line for the picker. */
  blurb: string;
  rulesReady: boolean;
};

export const STATES: Record<StateCode, FilmState> = {
  NV: { code: 'NV', name: 'Nevada', blurb: 'Purchases are checked against Nevada’s film tax credit rules.', rulesReady: true },
  TX: { code: 'TX', name: 'Texas', blurb: 'Texas rules are coming soon. Until then you can explore with the sample production.', rulesReady: false },
};

/** Order shown on the picker. */
export const STATE_LIST: FilmState[] = [STATES.NV, STATES.TX];

/** Remembers the chosen state on this browser. Logged-in users also keep it on their account as film_state. */
export const STATE_COOKIE = 'f2s_state';
export const STATE_COOKIE_OPTIONS = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 365 };

/** A valid state code, or null for anything else (a missing, old or tampered value). */
export const toStateCode = (v: unknown): StateCode | null =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(STATES, v) ? (v as StateCode) : null;
