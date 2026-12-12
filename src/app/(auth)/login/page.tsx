import type { Metadata } from 'next';
import AuthForm from '@/components/AuthForm';
import { safeNext } from '@/lib/server/accounts';

export const metadata: Metadata = { title: 'Log in · Fade2stage' };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <AuthForm key="login" mode="login" next={safeNext((await searchParams).next)} />;
}
