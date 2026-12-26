import { describe, expect, it } from 'vitest';
import { POSTS } from '../src/lib/posts';
import { SITE_NAV, isPublicPage } from '../src/lib/site';
import { spendRows } from '../src/lib/spendDemo';

describe('public website', () => {
  it('opens website pages to everyone and keeps the app closed', () => {
    for (const p of ['/home', '/blog/anything', ...SITE_NAV.map(([href]) => href)]) expect(isPublicPage(p)).toBe(true);
    for (const p of ['/', '/start', '/cards', '/hiring/new', '/reports', '/blogs', '/home/x']) expect(isPublicPage(p)).toBe(false);
  });
  it('gives every post its own address', () => expect(new Set(POSTS.map((p) => p.slug)).size).toBe(POSTS.length));
  it('shows home page answers that match the written reasons', () => {
    expect(spendRows().map((r) => [r.id, r.answer, r.back])).toEqual([
      ['vfg', 'Qualifies', '$727.50 estimated credit'], ['dlr', 'Needs review', 'Up to $351.00 if it’s approved'],
      ['pcg', 'Does not qualify', 'No credit for this one'], ['air', 'Does not qualify', 'No credit for this one'],
    ]);
  });
});
