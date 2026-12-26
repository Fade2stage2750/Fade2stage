import type { Metadata } from 'next';
import Referrals from '@/components/Referrals';

export const metadata: Metadata = {
  title: 'Founding Production Partners · Fade2stage',
  description: 'A referral program for line producers and UPMs who bring productions to Fade2stage.',
};

export default function Page() {
  return <Referrals />;
}
