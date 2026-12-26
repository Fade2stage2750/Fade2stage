import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BUDGET_STEPS, MAX, ROLES, TIERS, applicationRow, budgetLabel, checkApplication, tierFor, toApplication } from '../src/lib/referrals';

describe('referral payouts', () => {
  it('uses the right tier at each edge', () => {
    expect(tierFor(10_000).base).toBe(250);
    expect(tierFor(99_999).base).toBe(250);
    expect(tierFor(100_000).base).toBe(1000);
    expect(tierFor(20_000_000).base).toBe(1000);
    expect(tierFor(20_000_001).base).toBeNull();
  });
  it('has slider steps that rise from $10K to over $20M', () => {
    expect(BUDGET_STEPS).toEqual([...BUDGET_STEPS].sort((a, b) => a - b));
    expect([BUDGET_STEPS[0], BUDGET_STEPS.at(-1)!].map(budgetLabel)).toEqual(['$10K', '$20M+']);
    expect(budgetLabel(7_500_000)).toBe('$7.5M');
  });
});

describe('partner application', () => {
  const ok = { name: 'Sam Lee', email: 'sam@example.com', role: 'UPM', link: '', states: 'Nevada', budget: 'indie', own: false, message: '' };
  it('accepts a complete form, with or without a link', () => {
    expect(checkApplication(ok)).toEqual({});
    expect(checkApplication({ ...ok, link: 'linkedin.com/in/sam' })).toEqual({});
  });
  it('points out what is missing or wrong', () => {
    expect(Object.keys(checkApplication({ ...ok, name: ' ', email: 'sam@', role: '', states: '', budget: '' }))).toEqual(['name', 'email', 'role', 'states', 'budget']);
    expect(checkApplication({ ...ok, link: 'javascript:alert(1)' }).link).toBeTruthy();
    expect(checkApplication({ ...ok, message: 'x'.repeat(MAX.message + 1) }).message).toBeTruthy();
  });
  it('survives junk from the browser', () => {
    for (const junk of [null, 'x', { name: 5, own: 'yes' }]) expect(checkApplication(toApplication(junk)).name).toBeTruthy();
  });
  it('makes a row with a full link and a readable budget', () => {
    expect(applicationRow({ ...ok, link: ' linkedin.com/in/sam ', budget: 'studio' })).toMatchObject({ profile_url: 'https://linkedin.com/in/sam', budget_range: '$20M+ Custom Inquiry', message: null });
  });
  it('matches the roles and budgets the table accepts', () => {
    const sql = readFileSync('supabase/referral_applications.sql', 'utf8');
    for (const v of [...ROLES, ...TIERS.map((t) => t.formLabel)]) expect(sql).toContain(`'${v}'`);
  });
});
