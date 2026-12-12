// Accounts and sessions: every read and write of user data goes through here.
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { Db } from './db';
import { hashPassword, verifyPassword } from './password';

export type User = { id: string; email: string; name: string };
export const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
export const RESET_MS = 60 * 60 * 1000;
export const MAX_RESETS = 3;
export const MAX_FAILURES = 10;
export const FAILURE_WINDOW_MS = 15 * 60 * 1000;

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
const cleanEmail = (s: string) => s.trim().toLowerCase();

export type FormErrors = Partial<Record<'name' | 'email' | 'password' | 'form', string>>;

export const validEmail = (s: string) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
export const checkPassword = (p: string) =>
  p.length < 8 ? 'Use at least 8 characters.' : p.length > 128 ? 'Use 128 characters or fewer.' : undefined;

export function checkSignup(f: { name: string; email: string; password: string }): FormErrors {
  const err: FormErrors = {};
  if (!f.name.trim()) err.name = 'Enter your name.';
  else if (f.name.trim().length > 80) err.name = 'Use 80 characters or fewer.';
  if (!validEmail(f.email)) err.email = 'Enter a valid email address.';
  const pw = checkPassword(f.password);
  if (pw) err.password = pw;
  return err;
}

/** Returns the new user, or null if the email already has an account. */
export async function createUser(db: Db, f: { name: string; email: string; password: string }, now = Date.now()): Promise<User | null> {
  const user = { id: randomUUID(), email: cleanEmail(f.email), name: f.name.trim() };
  const hash = await hashPassword(f.password);
  const made = await db.q('INSERT INTO users (id, email, name, password_hash, created_at) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING RETURNING id',
    [user.id, user.email, user.name, hash, now]);
  return made.length ? user : null;
}

let dummy: Promise<string> | undefined;

/** Checks an email and password. After 10 wrong tries in 15 minutes, that email has to wait. */
export async function logIn(db: Db, emailRaw: string, password: string, now = Date.now()): Promise<User | 'wrong' | 'wait'> {
  const email = cleanEmail(emailRaw);
  await db.q('DELETE FROM login_failures WHERE at <= $1', [now - FAILURE_WINDOW_MS]);
  // Counted before the slow password check, one at a time per email, so many guesses sent at once can't slip past the limit.
  const allowed = await db.tx(async q => {
    await q('SELECT pg_advisory_xact_lock(1, hashtext($1))', [email]);
    const [{ n }] = await q<{ n: number }>('SELECT count(*)::int AS n FROM login_failures WHERE email = $1', [email]);
    if (n >= MAX_FAILURES) return false;
    await q('INSERT INTO login_failures (email, at) VALUES ($1, $2)', [email, now]);
    return true;
  });
  if (!allowed) return 'wait';

  const [row] = await db.q<User & { password_hash: string }>('SELECT id, email, name, password_hash FROM users WHERE email = $1', [email]);
  // An unknown email does the same work as a known one, so timing doesn't reveal who has an account.
  const ok = password.length <= 128 && await verifyPassword(password, row?.password_hash ?? await (dummy ??= hashPassword('no such account')));
  if (!row || !ok) return 'wrong';
  await db.q('DELETE FROM login_failures WHERE email = $1', [email]);
  return { id: row.id, email: row.email, name: row.name };
}

/** Starts a session. The browser gets the token; the database keeps only its hash. */
export async function createSession(db: Db, userId: string, now = Date.now()): Promise<{ token: string; expires: number }> {
  await db.q('DELETE FROM sessions WHERE expires_at <= $1', [now]);
  const token = randomBytes(32).toString('base64url');
  const expires = now + SESSION_MS;
  await db.q('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [sha256(token), userId, expires]);
  return { token, expires };
}

export async function sessionUser(db: Db, token: string | undefined, now = Date.now()): Promise<User | null> {
  if (!token) return null;
  const [row] = await db.q<User>('SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > $2', [sha256(token), now]);
  return row ? { id: row.id, email: row.email, name: row.name } : null;
}

export async function endSession(db: Db, token: string | undefined) {
  if (token) await db.q('DELETE FROM sessions WHERE token_hash = $1', [sha256(token)]);
}

/** Makes a one-time reset link token. Returns null if there is no such account, or it already has 3 unused links. */
export async function createReset(db: Db, emailRaw: string, now = Date.now()): Promise<{ user: User; token: string } | null> {
  await db.q('DELETE FROM password_resets WHERE expires_at <= $1', [now]);
  return db.tx(async q => {
    // FOR UPDATE makes requests for the same person take turns, so the limit of 3 holds.
    const [row] = await q<User>('SELECT id, email, name FROM users WHERE email = $1 FOR UPDATE', [cleanEmail(emailRaw)]);
    if (!row) return null;
    const [{ n }] = await q<{ n: number }>('SELECT count(*)::int AS n FROM password_resets WHERE user_id = $1', [row.id]);
    if (n >= MAX_RESETS) return null;
    const token = randomBytes(32).toString('base64url');
    await q('INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [sha256(token), row.id, now + RESET_MS]);
    return { user: { id: row.id, email: row.email, name: row.name }, token };
  });
}

export const resetIsValid = async (db: Db, token: string, now = Date.now()) =>
  (await db.q('SELECT 1 FROM password_resets WHERE token_hash = $1 AND expires_at > $2', [sha256(token), now])).length > 0;

/** Sets a new password. Uses up the link, cancels any others, and logs the person out everywhere. False if the link is no good. */
export async function resetPassword(db: Db, token: string, password: string, now = Date.now()): Promise<boolean> {
  if (!await resetIsValid(db, token, now)) return false;
  const hash = await hashPassword(password);
  return db.tx(async q => {
    // Taking the link here, in one step, means two uses at the same moment can't both work.
    const [used] = await q<{ user_id: string }>('DELETE FROM password_resets WHERE token_hash = $1 AND expires_at > $2 RETURNING user_id', [sha256(token), now]);
    if (!used) return false;
    const [{ email }] = await q<{ email: string }>('UPDATE users SET password_hash = $1 WHERE id = $2 RETURNING email', [hash, used.user_id]);
    await q('DELETE FROM password_resets WHERE user_id = $1', [used.user_id]);
    await q('DELETE FROM sessions WHERE user_id = $1', [used.user_id]);
    await q('DELETE FROM login_failures WHERE email = $1', [email]);
    return true;
  });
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
