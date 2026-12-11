import { describe, expect, it } from 'vitest';
import { check, RULES } from '../src/lib/rules';
import { TX } from '../src/lib/data';
import { presetForm, ttX } from '../src/lib/tester';
import { STS, readStripe, readStripeText } from '../src/lib/stripe';
import { signStripePayload, verifyStripeSignature } from '../src/lib/stripe-signature';

describe('Nevada schedule', () => {
  it('has all 426 accounts', () => expect(RULES.length).toBe(426));
});

describe('the 12 tester scenarios', () => {
  const expected: Record<string, string> = {
    nvlight: 'QE', flightdirect: 'NQ', flightagency: 'QE', kitca: 'NQ', kitnv: 'QE', passthru: 'QE',
    nostaff: 'NQ', unknown: 'REVIEW', mileage: 'REVIEW', ticket: 'NQ', insure: 'NQ', labor: 'REVIEW',
  };
  for (const [id, tag] of Object.entries(expected)) {
    it(`${id} → ${tag}`, () => expect(check(ttX(presetForm(id))).tag).toBe(tag));
  }
  it('mileage becomes QE once only Nevada miles are claimed', () => {
    expect(check(ttX({ ...presetForm('mileage'), miles: true })).tag).toBe('QE');
  });
  it('the completion bond never qualifies', () => {
    expect(check(ttX({ ...presetForm('nvlight'), acct: '6400' })).tag).toBe('NQ');
  });
  it('a QE purchase earns 15%', () => {
    expect(check(ttX(presetForm('nvlight'))).credit).toBe(351);
  });
});

describe('sample transactions', () => {
  const tags = Object.fromEntries(TX.map(x => [x.id, check(x).tag]));
  it('tag as before', () => expect(tags).toEqual({ dlr: 'REVIEW', vfg: 'QE', ssc: 'QE', mss: 'QE', pcg: 'NQ', air: 'NQ', pkt: 'NQ' }));
  it('Vegas Film Gear earns $727.50', () => expect(check(TX[1]).credit).toBe(727.5));
});

describe('Stripe purchases', () => {
  const tagOf = (id: string) => {
    const r = readStripe(STS.find(s => s[0] === id)![2]);
    if (r.err !== undefined) throw new Error(r.err);
    return check(ttX(r.form)).tag;
  };
  it('Las Vegas rental house webhook → QE', () => expect(tagOf('vfg')).toBe('QE'));
  it('Burbank supplier → NQ', () => expect(tagOf('pcg')).toBe('NQ'));
  it('Amazon → needs review', () => expect(tagOf('amzn')).toBe('REVIEW'));
  it('no budget line on the card → needs review', () => expect(tagOf('dlr')).toBe('REVIEW'));
  it('rejects invalid JSON and other objects', () => {
    expect(readStripeText('{not json').err).toMatch(/valid JSON/);
    expect(readStripeText('{"object":"charge"}').err).toMatch(/Issuing/);
  });
});

describe('Stripe webhook signatures', () => {
  const secret = 'whsec_test', body = '{"id":"evt_1"}';
  it('accepts a correctly signed body', () => expect(verifyStripeSignature(body, signStripePayload(body, secret), secret)).toBe(true));
  it('rejects a changed body', () => expect(verifyStripeSignature(body + ' ', signStripePayload(body, secret), secret)).toBe(false));
  it('rejects the wrong secret', () => expect(verifyStripeSignature(body, signStripePayload(body, 'whsec_other'), secret)).toBe(false));
  it('rejects an old signature', () => expect(verifyStripeSignature(body, signStripePayload(body, secret, 1000), secret)).toBe(false));
  it('rejects a missing header', () => expect(verifyStripeSignature(body, null, secret)).toBe(false));
});
