// Runs before every page: no login, no page. API routes are not covered; each one must check access itself.
// It also keeps Supabase's login cookies fresh, since pages can't update cookies while they render.
import { NextResponse, type NextRequest } from 'next/server';
import { DEMO_COOKIE } from '@/lib/server/session';
import { supabaseForProxy } from '@/lib/server/supabase';

const OPEN = ['/forgot-password', '/reset-password'];

export async function proxy(req: NextRequest) {
  // Form submissions pass through: the action or page that handles them does its own check.
  if (req.method !== 'GET' && req.method !== 'HEAD') return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  // Open to everyone: password reset, and where Google and email links come back to.
  if (OPEN.includes(pathname) || pathname.startsWith('/auth/')) return NextResponse.next();
  // Demo visitors see the sample pages, and can still open log in and sign up.
  if (req.cookies.has(DEMO_COOKIE)) return NextResponse.next();

  const authPage = pathname === '/login' || pathname === '/signup';
  const sb = supabaseForProxy(req, () => NextResponse.next({ request: req }));
  let loggedIn = false;
  // If Supabase doesn't answer, treat the visitor as logged out: they get the log in page, not an error.
  if (sb) { try { const { data } = await sb.client.auth.getClaims(); loggedIn = !!data?.claims?.sub; } catch (e) { console.error(e); } }
  const keep = (res: NextResponse) => { if (sb) for (const c of sb.response().cookies.getAll()) res.cookies.set(c); return res; };

  if (loggedIn && authPage) return keep(NextResponse.redirect(new URL('/', req.url)));
  if (!loggedIn && !authPage) {
    const to = new URL('/login', req.url);
    if (pathname !== '/') to.searchParams.set('next', pathname + search);
    return keep(NextResponse.redirect(to));
  }
  return sb ? sb.response() : NextResponse.next();
}

export const config = { matcher: ['/((?!api/|_next/|favicon.ico|samples/).*)'] };
