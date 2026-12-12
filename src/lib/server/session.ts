// Connects accounts to the browser's session cookie.
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDb } from './db';
import { createSession, endSession, sessionUser, type User } from './accounts';

export const SESSION_COOKIE = 'f2s_session';
export const DEMO_COOKIE = 'f2s_demo';

/** Who is looking at the page: a logged-in user, or a demo visitor with no account. Only for pages that show sample data. */
export async function requireViewer(): Promise<User & { demo: boolean }> {
  if ((await cookies()).has(DEMO_COOKIE)) return { id: 'demo', name: 'Demo visitor', email: 'Sample data, nothing is saved', demo: true };
  return { ...await requireUser(), demo: false };
}

/** Opens the demo. Needs no database. */
export async function startDemo() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.set(DEMO_COOKIE, '1', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' });
}

/** The logged-in user, never a demo visitor. Sends visitors who aren't logged in to the login page. Call this before reading or changing private data. */
export async function requireUser(): Promise<User> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value; // read first, so a build never opens the database
  const user = await sessionUser(await getDb(), token);
  if (!user) redirect('/login');
  return user;
}

export async function startSession(userId: string) {
  const jar = await cookies();
  const db = await getDb();
  await endSession(db, jar.get(SESSION_COOKIE)?.value);
  const { token, expires } = await createSession(db, userId);
  jar.delete(DEMO_COOKIE);
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: new Date(expires),
  });
}

export async function stopSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  jar.delete(DEMO_COOKIE);
  jar.delete(SESSION_COOKIE);
  if (token) await endSession(await getDb(), token);
}
