// POST /api/check: tag one purchase with the Nevada rules.
// Body: { "acct": "2800-18", "amt": 2340, "dept": "Grip & lighting", "v": { "nv": true, "place": "Las Vegas, NV" } }
import { NextResponse } from 'next/server';
import { check, type Purchase } from '@/lib/rules';

export async function POST(req: Request) {
  let body: Partial<Purchase>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Body must be JSON.' }, { status: 400 }); }
  if (typeof body.acct !== 'string' || typeof body.amt !== 'number' || !(body.amt >= 0)) {
    return NextResponse.json({ error: 'Send acct (a budget line such as "2800-18") and amt (a number).' }, { status: 400 });
  }
  const r = check({ acct: body.acct, amt: body.amt, dept: typeof body.dept === 'string' ? body.dept : '', v: body.v || {} });
  return NextResponse.json({ tag: r.tag, rate: r.rate, estimatedCredit: r.credit, account: r.a || null, checks: r.ch });
}
