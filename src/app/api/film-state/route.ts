// Saves the state picked on /choose-state, then opens the app.
// This is a plain form post to a fixed address, not a Server Function, on purpose: right after "View the demo" the address bar
// says /start while the picker is showing. Next.js then forwards the function call to another page and drops the cookie it sets,
// so people were asked for their state twice.
import { cookies } from 'next/headers';
import { safeNext } from '@/lib/server/accounts';
import { currentUser, DEMO_COOKIE } from '@/lib/server/session';
import { supabase } from '@/lib/server/supabase';
import { STATE_COOKIE, STATE_COOKIE_OPTIONS, toStateCode } from '@/lib/states';

// 303 makes the browser open the next page normally instead of posting the form to it.
const goTo = (path: string) => new Response(null, { status: 303, headers: { Location: path } });

export async function POST(req: Request) {
  const jar = await cookies();
  const demo = jar.has(DEMO_COOKIE);
  if (!demo && !await currentUser()) return goTo('/login');
  const form = await req.formData();
  const code = toStateCode(form.get('state'));
  const next = safeNext(form.get('next'));
  if (!code) return goTo(`/choose-state?error=pick${next !== '/' ? '&next=' + encodeURIComponent(next) : ''}`);
  jar.set(STATE_COOKIE, code, STATE_COOKIE_OPTIONS);
  // Logged-in users keep the choice on their account too, so they aren't asked again on another device.
  if (!demo) {
    const sb = await supabase();
    if (sb) { const { error } = await sb.auth.updateUser({ data: { film_state: code } }); if (error) console.error('Saving state failed:', error.message); }
  }
  return goTo(next === '/' ? '/start' : next);
}
