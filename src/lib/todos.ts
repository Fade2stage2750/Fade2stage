// The overview's "Needs you" list, worked out from what has happened in this visit, so it changes as people click around.
import type { State } from '@/components/Store';
import { TX } from './data';
import { usd } from './format';

export type Todo = { key: string; text: string; why: string; href: string; btn: string; tone: 'warn' | 'vio' | 'grey' };

/** Earlier sample work that isn't clickable in this prototype: older purchases with a reviewer, older missing receipts. */
export const OLDER = { checks: 11, receipts: 5 };

export function todos(S: State): Todo[] {
  const out: Todo[] = [];
  const dlr = TX.find(x => x.exc)!;
  if (!S.exc.queued) out.push(S.rc[dlr.id]
    ? { key: 'send', text: `Send ${dlr.m} for review`, why: 'The receipt is attached. One click left.', href: '/transactions/' + dlr.id, btn: 'Send', tone: 'warn' }
    : { key: 'check', text: `Check ${dlr.m}`, why: `${usd(dlr.amt, 2)} · the app can’t tell if this seller is a Nevada business.`, href: '/transactions/' + dlr.id, btn: 'Check', tone: 'warn' });
  for (const x of TX) if (!x.exc && !S.rc[x.id])
    out.push({ key: 'rc-' + x.id, text: `Add the receipt for ${x.m}`, why: `${usd(x.amt, 2)} · ${x.dept} · ${x.who}`, href: '/transactions/' + x.id, btn: 'Add', tone: 'grey' });
  for (const c of S.issued)
    out.push({ key: 'card-' + c.name, text: `${c.name}’s card isn’t active yet`, why: 'They need to activate it before they can buy anything.', href: '/cards', btn: 'View', tone: 'vio' });
  if (S.cam.frozen)
    out.push({ key: 'frozen', text: 'Alex Morgan’s camera card is frozen', why: 'No new purchases until you unfreeze it.', href: '/cards/camera', btn: 'View', tone: 'vio' });
  return out;
}
