// The Founding Production Partner referral program: payout tiers, the estimator's budget steps, and the form checks.
export type TierId = 'micro' | 'indie' | 'studio';
export type Tier = { id: TierId; name: string; range: string; formLabel: string; base: number | null };

export const PROFIT_SHARE = '3% Net Profit Bonus';
export const TIERS: Tier[] = [
  { id: 'micro', name: 'Micro-Drama & Commercial', range: '$10K–$99K', formLabel: '$10K–$99K', base: 250 },
  { id: 'indie', name: 'Indie Feature, Pilot & Series', range: '$100K–$20M', formLabel: '$100K–$20M', base: 1000 },
  { id: 'studio', name: 'Studio & Tentpole', range: '$20M+', formLabel: '$20M+ Custom Inquiry', base: null },
];
const [MICRO, INDIE, STUDIO] = TIERS;

/** Under $100K pays the small base, up to and including $20M pays the full base, above that is a custom deal. */
export const tierFor = (budget: number): Tier => (budget < 100_000 ? MICRO : budget <= 20_000_000 ? INDIE : STUDIO);

/** Slider steps. They're uneven on purpose, so small budgets are as easy to pick as large ones. The last one means "over $20M". */
export const BUDGET_STEPS = [
  ...[10, 15, 20, 30, 40, 50, 60, 75, 90, 100, 150, 200, 300, 400, 500, 750].map((k) => k * 1000),
  ...[1, 1.5, 2, 3, 4, 5, 7.5, 10, 12.5, 15, 17.5, 20].map((m) => m * 1_000_000),
  Infinity,
];
export const budgetLabel = (n: number) => (n === Infinity ? '$20M+' : n >= 1_000_000 ? `$${n / 1_000_000}M` : `$${n / 1000}K`);

export const ROLES = ['Line Producer', 'UPM', 'Production Accountant', 'Other'];

export type Application = { name: string; email: string; role: string; link: string; states: string; budget: string; own: boolean; message: string };
export type ApplicationErrors = Partial<Record<keyof Application, string>>;

/** The longest answer each field takes. The database table has the same limits. */
export const MAX = { name: 120, email: 254, link: 500, states: 200, message: 4000 } as const;

const fullLink = (v: string) => (/^[a-z][a-z\d+.-]*:/i.test(v) ? v : `https://${v}`);
const isWebLink = (v: string) => {
  try { const u = new URL(fullLink(v)); return /^https?:$/.test(u.protocol) && u.hostname.includes('.'); } catch { return false; }
};

export function checkApplication(a: Application): ApplicationErrors {
  const err: ApplicationErrors = {};
  if (!a.name.trim()) err.name = 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim())) err.email = 'Enter a valid email, like you@company.com.';
  if (!ROLES.includes(a.role)) err.role = 'Choose your role.';
  if (a.link.trim() && !isWebLink(a.link.trim())) err.link = 'Enter a full link, like linkedin.com/in/yourname.';
  if (!a.states.trim()) err.states = 'Enter at least one state.';
  if (!TIERS.some((t) => t.id === a.budget)) err.budget = 'Choose a budget range.';
  for (const k of Object.keys(MAX) as (keyof typeof MAX)[]) {
    const n = (k === 'link' && a.link.trim() ? fullLink(a.link.trim()) : a[k].trim()).length;
    if (n > MAX[k]) err[k] = `Keep this under ${MAX[k]} characters.`;
  }
  return err;
}

/** Turns whatever the browser sent into an application, so the server never trusts its shape. */
export function toApplication(input: unknown): Application {
  const o = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const text = (k: string) => (typeof o[k] === 'string' ? (o[k] as string) : '');
  return { name: text('name'), email: text('email'), role: text('role'), link: text('link'), states: text('states'), budget: text('budget'), own: o.own === true, message: text('message') };
}

/** A checked application as a row for the referral_applications table. */
export const applicationRow = (a: Application) => ({
  full_name: a.name.trim(),
  work_email: a.email.trim(),
  role: a.role,
  profile_url: a.link.trim() ? fullLink(a.link.trim()) : null,
  primary_states: a.states.trim(),
  budget_range: TIERS.find((t) => t.id === a.budget)?.formLabel ?? '',
  own_production: a.own,
  message: a.message.trim() || null,
});
