import type { ReactNode } from 'react';
import './site.css';
import SiteHeader from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteParts';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <div className="site"><SiteHeader /><div className="sheet"><main>{children}</main><SiteFooter /></div></div>;
}
