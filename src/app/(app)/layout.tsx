import type { ReactNode } from 'react';
import { StoreProvider } from '@/components/Store';
import Shell from '@/components/Shell';
import { requireUser } from '@/lib/server/session';

// Everything in this folder needs a logged-in user. Folder names in (brackets) don't appear in the web address.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const { id, name, email } = await requireUser();
  return <StoreProvider key={id}><Shell user={{ name, email }}>{children}</Shell></StoreProvider>;
}
