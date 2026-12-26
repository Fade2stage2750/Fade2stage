// Runs before every page. The public website is open to everyone; the app needs a login or the demo. API routes are not covered; each one must check access itself.
// It also keeps Supabase's login cookies fresh, since pages can't update cookies while they render.
// After logging in (or opening the demo), everyone picks the state they're filming in before they see the app.
import { NextResponse, type NextRequest } from 'next/server';
import { DEMO_COOKIE } from '@/lib/server/session';
import { HOME, isPublicPage } from '@/lib/site';
import { supabaseForProxy } from '@/lib/server/supabase';
import { STATE_COOKIE, STATE_COOKIE_OPTIONS, toStateCode } from '@/lib/states';

const OPEN = ['/forgot-password', '/reset-password'];
const PICKER = '/choose-state';

/** Sends the visitor to the state picker, then back to where they were going. */
const toPicker = (req: NextRequest) => {
  const { pathname, search } = req.nextUrl;
  const to = new URL(PICKER, req.url);
  if (pathname !== '/') to.searchParams.set('next', pathname + search);
  return NextResponse.redirect(to);
};

export async function proxy(req: NextRequest) {
  // Form submissions pass through: the action or page that handles them does its own check.
  if (req.method !== 'GET' && req.method !== 'HEAD') return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  // Open to everyone: the public website, password reset, and where Google and email links come back to.
  if (isPublicPage(pathname) || OPEN.includes(pathname) || pathname.startsWith('/auth/')) return NextResponse.next();

  const authPage = pathname === '/login' || pathname === '/signup';
  const hasState = !!toStateCode(req.cookies.get(STATE_COOKIE)?.value);

  // Demo visitors see the sample pages once they've picked a state, and can still open log in and sign up.
  if (req.cookies.has(DEMO_COOKIE)) return authPage || hasState || pathname === PICKER ? NextResponse.next() : toPicker(req);

  const sb = supabaseForProxy(req, () => NextResponse.next({ request: req }));
  let loggedIn = false, saved = null as ReturnType<typeof toStateCode>;
  // If Supabase doesn't answer, treat the visitor as logged out: they get the log in page, not an error.
  if (sb) {
    try {
      const { data } = await sb.client.auth.getClaims();
      loggedIn = !!data?.claims?.sub;
      saved = toStateCode((data?.claims?.user_metadata as Record<string, unknown> | undefined)?.film_state);
    } catch (e) { console.error(e); }
  }
  const keep = (res: NextResponse) => { if (sb) for (const c of sb.response().cookies.getAll()) res.cookies.set(c); return res; };

  if (loggedIn && authPage) return keep(NextResponse.redirect(new URL('/', req.url)));
  // New visitors get the website's home page at "/"; the app's overview is there once they log in or open the demo.
  if (!loggedIn && pathname === '/') return keep(NextResponse.rewrite(new URL(HOME, req.url)));
  if (!loggedIn && !authPage) {
    const to = new URL('/login', req.url);
    to.searchParams.set('next', pathname + search);
    return keep(NextResponse.redirect(to));
  }
  if (loggedIn && !hasState && pathname !== PICKER) {
    // A state they picked before is kept on their account: bring it back on this browser and reload the page.
    if (saved) { const res = keep(NextResponse.redirect(req.url)); res.cookies.set(STATE_COOKIE, saved, STATE_COOKIE_OPTIONS); return res; }
    return keep(toPicker(req));
  }
  return sb ? sb.response() : NextResponse.next();
}

export const config = { matcher: ['/((?!api/|_next/|favicon.ico|samples/|site/).*)'] };
