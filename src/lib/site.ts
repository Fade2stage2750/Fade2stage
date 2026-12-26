// The public website: its pages, menus and address. Anyone can open these without logging in.
export const SITE_NAV: [href: string, label: string][] = [['/incentives', 'Incentives'], ['/demo', 'Demo'], ['/referrals', 'Referrals'], ['/blog', 'Blog']];
export const FOOT_NAV: [href: string, label: string][] = [['/how-it-works', 'How it works'], ['/about', 'About']];
/** Pages search engines should list. /demo isn't one: it opens the app. */
export const SITE_PAGES = [...SITE_NAV, ...FOOT_NAV].map(([href]) => href).filter((href) => href !== '/demo');

/** The home page's own address. Visitors who aren't logged in also see it at "/", which is the app's overview for everyone else. */
export const HOME = '/home';

const PUBLIC = [HOME, '/demo', ...SITE_PAGES, '/sitemap.xml', '/robots.txt', '/icon.svg'];
export const isPublicPage = (path: string) => PUBLIC.includes(path) || path.startsWith('/blog/');

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.APP_URL || (host ? `https://${host}` : 'http://localhost:3000')).replace(/\/$/, '');
