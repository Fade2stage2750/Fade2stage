// The public website: its pages, menu and address. Anyone can open these without logging in.
export const SITE_NAV: [href: string, label: string][] = [
  ['/how-it-works', 'How it works'], ['/film-incentives', 'Film incentives'], ['/referrals', 'Referrals'], ['/blog', 'Blog'], ['/about', 'About'],
];

/** The home page's own address. Visitors who aren't logged in also see it at "/", which is the app's overview for everyone else. */
export const HOME = '/home';

const PUBLIC = [HOME, ...SITE_NAV.map(([href]) => href), '/sitemap.xml', '/robots.txt', '/icon.svg'];
export const isPublicPage = (path: string) => PUBLIC.includes(path) || path.startsWith('/blog/');

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.APP_URL || (host ? `https://${host}` : 'http://localhost:3000')).replace(/\/$/, '');
