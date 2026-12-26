// Where Supabase sends people back to: after "Continue with Google", and from the links in
// confirm-your-email and reset-password emails. It turns the one-time code into a logged-in session.
import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { safeNext } from '@/lib/server/accounts';
import { endDemo } from '@/lib/server/session';
import { supabase } from '@/lib/server/supabase';

const TYPES: EmailOtpType[] = ['signup', 'invite', 'magiclink', 'recovery', 'email_change', 'email'];

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const wanted = safeNext(p.get('next')), next = wanted === '/' ? '/start' : wanted;
  const fail = (why: string) => NextResponse.redirect(new URL(`/login?error=${why}`, req.url));
  if (p.get('error')) return fail(p.get('error') === 'access_denied' ? 'cancelled' : 'link');
  const sb = await supabase();
  if (!sb) return fail('setup');
  const code = p.get('code'), tokenHash = p.get('token_hash'), type = p.get('type') as EmailOtpType | null;
  let error: { code?: string; message: string } | null = null;
  if (code) ({ error } = await sb.auth.exchangeCodeForSession(code));
  else if (tokenHash && type && TYPES.includes(type)) ({ error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type }));
  else return fail('link');
  if (error) { console.error('Auth callback:', error.code, error.message); return fail('link'); }
  await endDemo();
  return NextResponse.redirect(new URL(next, req.url));
}
