import type { Metadata } from 'next';
import AuthForm from '@/components/AuthForm';
import { safeNext } from '@/lib/server/accounts';
import { STATES, toStateCode } from '@/lib/states';
import { supabaseConfig } from '@/lib/server/supabase';

export const metadata: Metadata = { title: 'Create your account · Fade2stage' };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[]; state?: string | string[] }> }) {
  const { next, state } = await searchParams, code = toStateCode(state);
  return <AuthForm key="signup" mode="signup" next={safeNext(next)} state={code ? STATES[code] : undefined} ready={!!supabaseConfig()} />;
}
