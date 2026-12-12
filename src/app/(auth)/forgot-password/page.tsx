import type { Metadata } from 'next';
import ForgotForm from '@/components/ForgotForm';

export const metadata: Metadata = { title: 'Forgot password · Fade2stage' };

export default function Page() { return <ForgotForm />; }
