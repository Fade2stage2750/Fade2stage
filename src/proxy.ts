// Runs before every page: no login, no page. API routes are not covered; each one must check access itself.
import { NextResponse, type NextRequest } from 'next/server';
import { getDb } from '@/lib/server/db';
import { sessionUser } from '@/lib/server/accounts';
import { DEMO_COOKIE, SESSION_COOKIE } from '@/lib/server/session';

export async function proxy(req: NextRequest) {
  // Form submissions pass through: the action or page that handles them does its own check.
  if (req.method !== 'GET' && req.method !== 'HEAD') return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  const authPage = pathname === '/login' || pathname === '/signup';
  // Open to everyone, logged in or not.
  if (pathname === '/forgot-password' || pathname === '/reset-password') return NextResponse.next();
  // Demo visitors see the sample pages, and can still open log in and sign up.
  if (req.cookies.has(DEMO_COOKIE)) return NextResponse.next();
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  let user = null;
  // If the database doesn't answer, treat the visitor as logged out: they get the log in page, not an error.
  try { if (token) user = await sessionUser(await getDb(), token); } catch (e) { console.error(e); }
  if (user && authPage) return NextResponse.redirect(new URL('/', req.url));
  if (!user && !authPage) {
    const to = new URL('/login', req.url);
    if (pathname !== '/') to.searchParams.set('next', pathname + search);
    return NextResponse.redirect(to);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!api/|_next/|favicon.ico).*)'] };
