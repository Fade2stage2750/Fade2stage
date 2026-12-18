// Crew hiring: online start packets instead of paper. This is a preview of the workflow.
// Fade2stage runs the steps and tracks what's missing; a payroll partner (not chosen yet) will collect and store
// the sensitive pieces: Social Security numbers, ID checks and bank details. Fade2stage never stores those itself.
import { PRODUCTION } from './production';

export type HireType = 'employee' | 'contractor';
export type DocId = 'deal' | 'contact' | 'w4' | 'i9' | 'deposit' | 'w9' | 'residency' | 'union';
/** "partner": the payroll partner collects it (sensitive). "fade2stage": collected here. */
export type Handler = 'partner' | 'fade2stage';
export type Doc = { id: DocId; label: string; what: string; handler: Handler; forCredit?: boolean };

export const DOCS: Record<DocId, Doc> = {
  deal: { id: 'deal', label: 'Deal memo', what: 'Their job, rate and start date, signed by both sides.', handler: 'fade2stage' },
  contact: { id: 'contact', label: 'Contact details', what: 'Address, phone and an emergency contact.', handler: 'fade2stage' },
  w4: { id: 'w4', label: 'Form W-4 · tax withholding', what: 'How much federal tax to hold back from each paycheck.', handler: 'partner' },
  i9: { id: 'i9', label: 'Form I-9 · allowed to work in the US', what: 'A form plus an ID check that they can legally work in the US.', handler: 'partner' },
  deposit: { id: 'deposit', label: 'Direct deposit', what: 'The bank account their pay goes to.', handler: 'partner' },
  w9: { id: 'w9', label: 'Form W-9 · contractor tax info', what: 'Legal name, address and tax ID for someone paid as a contractor.', handler: 'partner' },
  residency: { id: 'residency', label: `${PRODUCTION.state} residency proof`, what: `A signed statement and a document showing they live in ${PRODUCTION.state}, such as a state driver’s license or ID. Local crew can raise the tax credit.`, handler: 'fade2stage', forCredit: true },
  union: { id: 'union', label: 'Union details', what: 'Their union and member number, for union rules and benefits.', handler: 'fade2stage' },
};

/** Which forms a new hire gets. Employees are on payroll (W-4, I-9, direct deposit); contractors fill a W-9. */
export function packetFor(type: HireType, union: boolean): DocId[] {
  const forms: DocId[] = type === 'employee' ? ['deal', 'contact', 'w4', 'i9', 'deposit', 'residency'] : ['deal', 'contact', 'w9', 'residency'];
  return union ? [...forms, 'union'] : forms;
}

export type Hire = {
  id: string; name: string; email: string; dept: string; role: string;
  type: HireType; union: boolean;
  /** What they said when the packet was sent: lives in the production's state? null = not sure yet. */
  local: boolean | null;
  sent: string; done: DocId[];
};

export const docsOf = (h: Hire) => packetFor(h.type, h.union);
export const missingOf = (h: Hire) => docsOf(h).filter(d => !h.done.includes(d));
export type HireStatus = 'not-started' | 'in-progress' | 'complete';
export function statusOf(h: Hire): HireStatus {
  if (!missingOf(h).length) return 'complete';
  return h.done.length ? 'in-progress' : 'not-started';
}
/** For the tax credit: "proven" local crew have residency proof in; "pending" say they're local but haven't proven it. */
export type Residency = 'proven' | 'pending' | 'not-local' | 'unknown';
export function residencyOf(h: Hire): Residency {
  if (h.done.includes('residency') && h.local !== false) return 'proven';
  if (h.local === false) return 'not-local';
  return h.local ? 'pending' : 'unknown';
}

export function hiringSummary(hires: Hire[]) {
  const res = hires.map(residencyOf);
  return {
    sent: hires.length,
    complete: hires.filter(h => statusOf(h) === 'complete').length,
    missing: hires.reduce((a, h) => a + missingOf(h).length, 0),
    localProven: res.filter(r => r === 'proven').length,
    localClaimed: res.filter(r => r === 'proven' || r === 'pending').length,
  };
}

/** Sample crew for the demo. Names are made up. */
export const sampleHires = (): Hire[] => [
  { id: 'h1', name: 'Maya Torres', email: 'maya.torres@example.com', dept: 'Camera', role: '2nd Assistant Camera', type: 'employee', union: true, local: true, sent: 'Dec 2', done: ['deal', 'contact', 'w4', 'i9', 'deposit', 'residency', 'union'] },
  { id: 'h2', name: 'Chris Nakamura', email: 'chris.n@example.com', dept: 'Grip & Electric', role: 'Best Boy Grip', type: 'employee', union: true, local: true, sent: 'Dec 3', done: ['deal', 'contact', 'w4', 'deposit', 'union'] },
  { id: 'h3', name: 'Dana Brooks', email: 'dana.brooks@example.com', dept: 'Art', role: 'Set Dresser', type: 'employee', union: false, local: false, sent: 'Dec 3', done: ['deal', 'contact', 'w4', 'i9', 'deposit', 'residency'] },
  { id: 'h4', name: 'Sam Ortiz', email: 'sam.ortiz@example.com', dept: 'Locations', role: 'Location Scout', type: 'contractor', union: false, local: true, sent: 'Dec 5', done: ['deal', 'contact', 'residency'] },
  { id: 'h5', name: 'Riley Chen', email: 'riley.chen@example.com', dept: 'Production', role: 'Production Assistant', type: 'employee', union: false, local: null, sent: 'Today', done: [] },
];

/**
 * What a payroll partner has to provide. When a partner is chosen, write one implementation of this
 * (their API calls) and swap it in for DEMO_PARTNER. Nothing else in the hiring screens should need to change.
 */
export interface PayrollPartner {
  name: string;
  connected: boolean;
  /** Start the partner's part of the packet (W-4, I-9, direct deposit or W-9) and return the link the hire opens. */
  startOnboarding(hire: Hire, docs: DocId[]): Promise<{ link: string }>;
  /** Which of the partner's forms this person has finished. */
  finishedDocs(hireId: string): Promise<DocId[]>;
}

export const DEMO_PARTNER: PayrollPartner = {
  name: 'Payroll partner (not chosen yet)',
  connected: false,
  async startOnboarding(hire) { return { link: `/hiring/${hire.id}` }; },
  async finishedDocs() { return []; },
};
