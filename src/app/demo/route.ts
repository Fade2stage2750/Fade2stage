// fade2stage.../demo: a link anyone can share that opens the Desert Bloom sample film.
import { cookies } from 'next/headers';
import { currentUser, DEMO_COOKIE, startDemo } from '@/lib/server/session';

const goTo = (path: string) => new Response(null, { status: 303, headers: { Location: path, 'Cache-Control': 'no-store' } });

export async function GET() {
  // Someone who's logged in already has the sample film, and opening the demo would log them out.
  if (await currentUser()) return goTo('/overview');
  if (!(await cookies()).has(DEMO_COOKIE)) await startDemo();
  return goTo('/start');
}
