// Accounts and sessions: every read and write of user data goes through here.
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { hashPassword, verifyPassword } from './password';

export type User = { id: string; email: string; name: string };
export const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_FAILURES = 10;
export const FAILURE_WINDOW_MS = 15 * 60 * 1000;

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
const cleanEmail = (s: string) => s.trim().toLowerCase();

export type FormErrors = Partial<Record<'name' | 'email' | 'password' | 'form', string>>;

export function checkSignup(f: { name: string; email: string; password: string }): FormErrors {
  const err: FormErrors = {};
  if (!f.name.trim()) err.name = 'Enter your name.';
  else if (f.name.trim().length > 80) err.name = 'Use 80 characters or fewer.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()) || f.email.length > 254) err.email = 'Enter a valid email address.';
  if (f.password.length < 8) err.password = 'Use at least 8 characters.';
  else if (f.password.length > 128) err.password = 'Use 128 characters or fewer.';
  return err;
}

/** Returns the new user, or null if the email already has an account. */
export async function createUser(db: DatabaseSync, f: { name: string; email: string; password: string }, now = Date.now()): Promise<User | null> {
  const user = { id: randomUUID(), email: cleanEmail(f.email), name: f.name.trim() };
  const hash = await hashPassword(f.password);
  const r = db.prepare('INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING')
    .run(user.id, user.email, user.name, hash, now);
  return Number(r.changes) ? user : null;
}

let dummy: Promise<string> | undefined;

/** Checks an email and password. After 10 wrong tries in 15 minutes, that email has to wait. */
export async function logIn(db: DatabaseSync, emailRaw: string, password: string, now = Date.now()): Promise<User | 'wrong' | 'wait'> {
  const email = cleanEmail(emailRaw);
  db.prepare('DELETE FROM login_failures WHERE at <= ?').run(now - FAILURE_WINDOW_MS);
  const { n } = db.prepare('SELECT count(*) AS n FROM login_failures WHERE email = ?').get(email) as { n: number };
  if (n >= MAX_FAILURES) return 'wait';
  // Counted before the slow password check, so many guesses sent at once can't slip past the limit.
  db.prepare('INSERT INTO login_failures (email, at) VALUES (?, ?)').run(email, now);

  const row = db.prepare('SELECT id, email, name, password_hash FROM users WHERE email = ?').get(email) as (User & { password_hash: string }) | undefined;
  // An unknown email does the same work as a known one, so timing doesn't reveal who has an account.
  const ok = password.length <= 128 && await verifyPassword(password, row?.password_hash ?? await (dummy ??= hashPassword('no such account')));
  if (!row || !ok) return 'wrong';
  db.prepare('DELETE FROM login_failures WHERE email = ?').run(email);
  return { id: row.id, email: row.email, name: row.name };
}

/** Starts a session. The browser gets the token; the database keeps only its hash. */
export function createSession(db: DatabaseSync, userId: string, now = Date.now()): { token: string; expires: number } {
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now);
  const token = randomBytes(32).toString('base64url');
  const expires = now + SESSION_MS;
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(sha256(token), userId, expires);
  return { token, expires };
}

export function sessionUser(db: DatabaseSync, token: string | undefined, now = Date.now()): User | null {
  if (!token) return null;
  const row = db.prepare('SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?')
    .get(sha256(token), now) as User | undefined;
  return row ? { id: row.id, email: row.email, name: row.name } : null;
}

export function endSession(db: DatabaseSync, token: string | undefined) {
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
}

/** Where to go after login: only a path on this site, never another website. */
export function safeNext(next: unknown): string {
  if (typeof next !== 'string' || !next.startsWith('/')) return '/';
  try {
    const u = new URL(next, 'http://site.invalid');
    const path = u.pathname + u.search;
    return u.origin === 'http://site.invalid' && !path.startsWith('//') ? path : '/';
  } catch { return '/'; }
}
