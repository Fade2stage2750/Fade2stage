// Connects accounts to the browser's session cookie.
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDb } from './db';
import { createSession, endSession, sessionUser, type User } from './accounts';

export const SESSION_COOKIE = 'f2s_session';

/** The logged-in user. Sends visitors who aren't logged in to the login page. Call this before reading or changing private data. */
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
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: new Date(expires),
  });
}

export async function stopSession() {
  const jar = await cookies();
  await endSession(await getDb(), jar.get(SESSION_COOKIE)?.value);
  jar.delete(SESSION_COOKIE);
}
