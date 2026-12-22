import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { StoreProvider } from '@/components/Store';
import Shell from '@/components/Shell';
import { requireViewer } from '@/lib/server/session';
import { STATE_COOKIE, toStateCode } from '@/lib/states';

// Everything in this folder needs a logged-in user or a demo visitor. These pages only show sample data:
// before one shows real data, it must call requireUser(), which keeps demo visitors out. Folder names in (brackets) don't appear in the web address.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const { id, name, email, demo } = await requireViewer();
  // The proxy sends anyone without a state to the picker first, so Nevada here is only a fallback.
  const state = toStateCode((await cookies()).get(STATE_COOKIE)?.value) ?? 'NV';
  return <StoreProvider key={id}><Shell user={{ name, email, demo }} state={state}>{children}</Shell></StoreProvider>;
}
