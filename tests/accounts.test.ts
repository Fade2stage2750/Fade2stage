import { beforeEach, describe, expect, it } from 'vitest';
import type { DatabaseSync } from 'node:sqlite';
import { openDb } from '../src/lib/server/db';
import { FAILURE_WINDOW_MS, MAX_FAILURES, SESSION_MS, checkSignup, createSession, createUser, endSession, logIn, safeNext, sessionUser } from '../src/lib/server/accounts';

const casey = { name: ' Casey Rivera ', email: 'Casey@Example.com', password: 'test-password-1' };
let db: DatabaseSync;
beforeEach(() => { db = openDb(':memory:'); });

describe('sign up', () => {
  it('checks every field', () => {
    expect(Object.keys(checkSignup({ name: ' ', email: 'nope', password: 'short' }))).toEqual(['name', 'email', 'password']);
    expect(checkSignup(casey)).toEqual({});
  });
  it('tidies the name and email', async () => {
    expect(await createUser(db, casey)).toMatchObject({ name: 'Casey Rivera', email: 'casey@example.com' });
  });
  it('allows one account per email, whatever the capitals', async () => {
    await createUser(db, casey);
    expect(await createUser(db, { ...casey, email: 'CASEY@example.com' })).toBeNull();
  });
  it('never stores the password itself', async () => {
    await createUser(db, casey);
    expect(JSON.stringify(db.prepare('SELECT * FROM users').all())).not.toContain(casey.password);
  });
});

describe('log in', () => {
  beforeEach(async () => { await createUser(db, casey); });
  it('accepts the right password', async () => expect(await logIn(db, 'casey@example.com ', casey.password)).toMatchObject({ name: 'Casey Rivera' }));
  it('gives the same answer for a wrong password and an unknown email', async () => {
    expect(await logIn(db, casey.email, 'wrong-password')).toBe('wrong');
    expect(await logIn(db, 'nobody@example.com', casey.password)).toBe('wrong');
  });
  it('makes an email wait after too many wrong tries, even sent all at once', async () => {
    const t = Date.now();
    const tries = await Promise.all(Array.from({ length: MAX_FAILURES + 2 }, () => logIn(db, casey.email, 'wrong', t)));
    expect(tries.filter(r => r === 'wait').length).toBe(2);
    expect(await logIn(db, casey.email, casey.password, t)).toBe('wait');
    expect(await logIn(db, casey.email, casey.password, t + FAILURE_WINDOW_MS)).toMatchObject({ name: 'Casey Rivera' });
  }, 30_000);
});

describe('sessions', () => {
  it('last 7 days, end on log out, and store only a hash of the token', async () => {
    const user = (await createUser(db, casey))!;
    const a = createSession(db, user.id, 1000);
    expect(sessionUser(db, a.token, 1000)).toEqual(user);
    expect(sessionUser(db, a.token, 1000 + SESSION_MS)).toBeNull();
    expect(JSON.stringify(db.prepare('SELECT * FROM sessions').all())).not.toContain(a.token);
    endSession(db, a.token);
    expect(sessionUser(db, a.token, 1000)).toBeNull();
    expect(sessionUser(db, 'made-up')).toBeNull();
    expect(sessionUser(db, undefined)).toBeNull();
  });
});

describe('where to go after login', () => {
  it('keeps pages on this site', () => expect(safeNext('/transactions/vfg?a=1')).toBe('/transactions/vfg?a=1'));
  for (const bad of ['https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', '/.//evil.example', 'tax', undefined])
    it(`refuses ${JSON.stringify(bad)}`, () => expect(safeNext(bad)).toBe('/'));
});
