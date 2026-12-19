import type { Metadata } from 'next';
import AuthForm from '@/components/AuthForm';
import { safeNext } from '@/lib/server/accounts';
import { supabaseConfig } from '@/lib/server/supabase';

export const metadata: Metadata = { title: 'Create your account · Fade2stage' };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <AuthForm key="signup" mode="signup" next={safeNext((await searchParams).next)} ready={!!supabaseConfig()} />;
}
