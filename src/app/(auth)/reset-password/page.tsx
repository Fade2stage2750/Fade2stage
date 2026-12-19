import type { Metadata } from 'next';
import ResetForm from '@/components/ResetForm';
import { currentUser } from '@/lib/server/session';

export const metadata: Metadata = { title: 'Choose a new password · Fade2stage', referrer: 'no-referrer' };

// The reset email's link goes through /auth/callback, which logs them in; without that, the link has expired or was used.
export default async function Page() {
  return <ResetForm valid={!!await currentUser()} />;
}
