import { describe, expect, it } from 'vitest';
import { STATES, STATE_LIST, toStateCode } from '../src/lib/states';

describe('states to film in', () => {
  it('offers Nevada and Texas, with only Nevada’s rules written in', () => {
    expect(STATE_LIST.map(s => s.name)).toEqual(['Nevada', 'Texas']);
    expect(STATES.NV.rulesReady).toBe(true);
    expect(STATES.TX.rulesReady).toBe(false);
  });
  it('accepts only known state codes', () => {
    expect(toStateCode('NV')).toBe('NV');
    expect(toStateCode('TX')).toBe('TX');
    for (const bad of ['nv', 'CA', '', 'toString', '__proto__', null, undefined, 7]) expect(toStateCode(bad)).toBeNull();
  });
});
