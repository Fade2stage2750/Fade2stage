import type { Metadata } from 'next';
import AuthForm from '@/components/AuthForm';
import { safeNext } from '@/lib/server/accounts';
import { supabaseConfig } from '@/lib/server/supabase';

export const metadata: Metadata = { title: 'Log in · Fade2stage' };

const NOTICES: Record<string, string> = { done: 'Password changed. Log in with your new password.' };
const ERRORS: Record<string, string> = {
  link: 'That link didn’t work. It may have expired or been used already. Try again, or ask for a new email.',
  google: 'Signing in with Google didn’t work. Try again, or use your email.',
  cancelled: 'Google sign-in was cancelled.',
  setup: 'Accounts aren’t connected yet. You can still view the demo.',
};
const one = (v: string | string[] | undefined) => (typeof v === 'string' ? v : '');

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[]; reset?: string | string[]; error?: string | string[] }> }) {
  const { next, reset, error } = await searchParams;
  return <AuthForm key="login" mode="login" next={safeNext(next)} ready={!!supabaseConfig()} notice={NOTICES[one(reset)]} error={ERRORS[one(error)]} />;
}
