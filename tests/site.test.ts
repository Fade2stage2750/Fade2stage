import { describe, expect, it } from 'vitest';
import { POSTS } from '../src/lib/posts';
import { SITE_NAV, SITE_PAGES, isPublicPage } from '../src/lib/site';
import { DEPTS, SWIPES, badgeOf, decide, meter } from '../src/lib/landing';
import { checkWaitlist, noneText, statusOf } from '../src/lib/incentives';
import { STATE_SHAPES } from '../src/lib/usMap';

describe('public website', () => {
  it('opens website pages to everyone and keeps the app closed', () => {
    for (const p of ['/', '/blog/anything', '/demo', '/blog', ...SITE_PAGES, ...SITE_NAV.map(([href]) => href.split('#')[0])]) expect(isPublicPage(p)).toBe(true);
    for (const p of ['/overview', '/start', '/cards', '/hiring/new', '/reports', '/blogs', '/home/x', '/demo/x']) expect(isPublicPage(p)).toBe(false);
  });
  it('gives every post its own address', () => expect(new Set(POSTS.map((p) => p.slug)).size).toBe(POSTS.length));
  it('flags each sample purchase and adds it to the spend meter', () => {
    expect(SWIPES.map((s) => badgeOf(s, false))).toEqual(['Qualified Local Spend • W-9 Verified • +$360 Est. Credit', 'Needs Review • Receipt and Nevada Vendor Check Missing', 'Non-Qualified Vendor • Excluded from Credit']);
    const all = SWIPES.map((s) => s.id);
    expect(badgeOf(SWIPES[1], true)).toBe('Qualified Local Spend • Vendor Confirmed • +$73 Est. Credit');
    expect(meter(['grip'], false)).toMatchObject({ total: 2400, credit: 360, ready: 100 });
    expect(meter(all, false)).toEqual({ green: 2400, yellow: 485, red: 620, total: 3505, credit: 360, ready: 68 });
    expect(meter(all, true)).toMatchObject({ green: 2885, yellow: 0, red: 620, credit: 432.75, ready: 82 });
    expect(meter([], false)).toMatchObject({ total: 0, ready: 0 });
  });
  it('declines a department purchase when the card is frozen or over its cap', () => {
    for (const d of DEPTS) {
      expect(decide(d, d.cap, false)).toBe('ok');
      expect(decide(d, d.spent + d.amount - 1, false)).toBe('over');
      expect(decide(d, d.cap, true)).toBe('frozen');
    }
  });
  it('gives every state on the map one status', () => {
    expect(new Set(STATE_SHAPES.map(([c]) => c)).size).toBe(51);
    const count = (s: string) => STATE_SHAPES.filter(([c]) => statusOf(c) === s).length;
    expect([count('live'), count('soon'), count('none')]).toEqual([1, 38, 12]);
    expect(noneText('WY')).toBe('Wyoming currently does not offer a state film production tax incentive.');
  });
  it('takes a waitlist email only for states that are coming soon', () => {
    expect(checkWaitlist('CA', 'a@b.co')).toBeNull();
    for (const [c, e] of [['CA', 'nope'], ['WY', 'a@b.co'], ['NV', 'a@b.co'], ['ZZ', 'a@b.co'], ['CA', 'a'.repeat(260) + '@b.co']]) expect(checkWaitlist(c, e)).toBeTruthy();
  });
});
