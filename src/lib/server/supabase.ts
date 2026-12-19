// Supabase Auth: Supabase keeps the accounts and passwords; Fade2stage only keeps the browser's session cookies.
// The project address and its public (publishable/anon) key come from Vercel's environment settings.
// That key is safe in a browser by design; the service_role (secret) key must never be used here.
import { createServerClient } from '@supabase/ssr';
import { cookies, headers } from 'next/headers';
import type { NextRequest, NextResponse } from 'next/server';

export function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}

/** For server pages, Server Functions and Route Handlers. Null when Supabase isn't set up (local development, or before it's connected). */
export async function supabase() {
  const cfg = supabaseConfig();
  if (!cfg) return null;
  const jar = await cookies();
  return createServerClient(cfg.url, cfg.key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: list => {
        // Pages can't set cookies while they render; the proxy refreshes the session on the way in, so this is safe to skip.
        try { for (const { name, value, options } of list) jar.set(name, value, options); } catch { /* rendering a page */ }
      },
    },
  });
}

/** For the proxy: reads cookies from the request and writes refreshed ones to the response. */
export function supabaseForProxy(req: NextRequest, res: () => NextResponse) {
  const cfg = supabaseConfig();
  if (!cfg) return null;
  let out = res();
  const client = createServerClient(cfg.url, cfg.key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list, extra) => {
        for (const { name, value } of list) req.cookies.set(name, value);
        out = res();
        for (const { name, value, options } of list) out.cookies.set(name, value, options);
        for (const [k, v] of Object.entries(extra ?? {})) out.headers.set(k, v);
      },
    },
  });
  return { client, response: () => out };
}

/** The site's own address, for links in emails and for sign-in with Google to come back to. */
export async function siteUrl(): Promise<string> {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host');
  if (host) return `${h.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https')}://${host}`;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : 'http://localhost:3000';
}
