import type { Metadata } from 'next';
import ResetForm from '@/components/ResetForm';
import { getDb } from '@/lib/server/db';
import { resetIsValid } from '@/lib/server/accounts';

// The link in the address bar is a secret, so it is never passed on to other sites.
export const metadata: Metadata = { title: 'Choose a new password · Fade2stage', referrer: 'no-referrer' };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  const t = typeof token === 'string' ? token : '';
  return <ResetForm token={t} valid={!!t && await resetIsValid(await getDb(), t)} />;
}
