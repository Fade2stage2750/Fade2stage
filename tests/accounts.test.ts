import { describe, expect, it } from 'vitest';
import type { User } from '@supabase/supabase-js';
import { authMessage, checkPassword, checkSignup, safeNext, toUser, validEmail } from '../src/lib/server/accounts';

describe('sign up form', () => {
  it('checks every field', () => {
    expect(checkSignup({ name: ' ', email: 'nope', password: 'short' })).toEqual({ name: 'Enter your name.', email: 'Enter a valid email address.', password: 'Use at least 8 characters.' });
    expect(checkSignup({ name: 'Casey Rivera', email: 'casey@example.com', password: 'long enough pw' })).toEqual({});
  });
  it('keeps passwords within what Supabase accepts', () => {
    expect(checkPassword('a'.repeat(72))).toBeUndefined();
    expect(checkPassword('a'.repeat(73))).toBe('Use 72 characters or fewer.');
  });
  it('checks emails', () => {
    expect(validEmail(' casey@example.com ')).toBe(true);
    expect(validEmail('casey@example')).toBe(false);
  });
});

describe('Supabase users', () => {
  const base = { id: 'u1', app_metadata: {}, aud: 'authenticated', created_at: '' } as unknown as User;
  it('uses the name from sign up, or Google’s full name, or the start of the email', () => {
    expect(toUser({ ...base, email: 'casey@example.com', user_metadata: { name: 'Casey Rivera' } })).toEqual({ id: 'u1', email: 'casey@example.com', name: 'Casey Rivera' });
    expect(toUser({ ...base, email: 'jo@example.com', user_metadata: { full_name: 'Jo Park' } }).name).toBe('Jo Park');
    expect(toUser({ ...base, email: 'sam@example.com', user_metadata: {} }).name).toBe('sam');
  });
  it('explains Supabase errors in plain words, and never shows its raw message', () => {
    expect(authMessage('invalid_credentials')).toBe('That email and password don’t match an account.');
    expect(authMessage('email_not_confirmed')).toMatch(/Confirm your email/);
    expect(authMessage('something_new')).toBe('Something went wrong. Try again in a moment.');
  });
});

describe('where to go after login', () => {
  it('keeps pages on this site', () => expect(safeNext('/transactions/vfg?a=1')).toBe('/transactions/vfg?a=1'));
  for (const bad of ['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', 42, undefined])
    it(`refuses ${JSON.stringify(bad)}`, () => expect(safeNext(bad)).toBe('/'));
});
