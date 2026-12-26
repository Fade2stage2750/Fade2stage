import { describe, expect, it } from 'vitest';
import { POSTS } from '../src/lib/posts';
import { SITE_NAV, SITE_PAGES, isPublicPage } from '../src/lib/site';
import { SWIPES, creditFor } from '../src/lib/heroSwipes';
import { checkWaitlist, noneText, statusOf } from '../src/lib/incentives';
import { STATE_SHAPES } from '../src/lib/usMap';

describe('public website', () => {
  it('opens website pages to everyone and keeps the app closed', () => {
    for (const p of ['/', '/blog/anything', ...SITE_PAGES, ...SITE_NAV.map(([href]) => href)]) expect(isPublicPage(p)).toBe(true);
    for (const p of ['/overview', '/start', '/cards', '/hiring/new', '/reports', '/blogs', '/home/x', '/demo/x']) expect(isPublicPage(p)).toBe(false);
  });
  it('gives every post its own address', () => expect(new Set(POSTS.map((p) => p.slug)).size).toBe(POSTS.length));
  it('works out the credit on each home page purchase', () => {
    expect(SWIPES.map((s) => [s.id, creditFor(s)])).toEqual([['grip', 620], ['lease', 1000], ['food', 0]]);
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
