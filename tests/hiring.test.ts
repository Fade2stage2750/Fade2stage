import { describe, expect, it } from 'vitest';
import { DOCS, hiringSummary, missingOf, packetFor, residencyOf, sampleHires, statusOf, type Hire } from '../src/lib/hiring';

const hire = (p: Partial<Hire>): Hire => ({ id: 'x', name: 'A', email: 'a@example.com', dept: 'Camera', role: 'AC', type: 'employee', union: false, local: true, sent: 'Today', done: [], ...p });

describe('crew start packets', () => {
  it('gives employees payroll forms and contractors a W-9', () => {
    expect(packetFor('employee', false)).toEqual(['deal', 'contact', 'w4', 'i9', 'deposit', 'residency']);
    expect(packetFor('contractor', false)).toEqual(['deal', 'contact', 'w9', 'residency']);
    expect(packetFor('employee', true)).toContain('union');
  });

  it('leaves every sensitive form to the payroll partner', () => {
    for (const d of ['w4', 'i9', 'deposit', 'w9'] as const) expect(DOCS[d].handler).toBe('partner');
    expect(DOCS.residency.handler).toBe('fade2stage');
  });

  it('tracks status and what is missing', () => {
    expect(statusOf(hire({}))).toBe('not-started');
    expect(statusOf(hire({ done: ['deal'] }))).toBe('in-progress');
    expect(missingOf(hire({ type: 'contractor', done: ['deal', 'contact'] }))).toEqual(['w9', 'residency']);
    expect(statusOf(hire({ type: 'contractor', done: ['deal', 'contact', 'w9', 'residency'] }))).toBe('complete');
  });

  it('counts local crew only once residency proof is in', () => {
    expect(residencyOf(hire({ local: true }))).toBe('pending');
    expect(residencyOf(hire({ local: true, done: ['residency'] }))).toBe('proven');
    expect(residencyOf(hire({ local: false, done: ['residency'] }))).toBe('not-local');
    expect(residencyOf(hire({ local: null }))).toBe('unknown');
  });

  it('sums up the sample crew', () => {
    expect(hiringSummary(sampleHires())).toEqual({ sent: 5, complete: 2, missing: 9, localProven: 2, localClaimed: 3 });
  });
});
