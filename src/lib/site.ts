// The public website: its pages, menus and address. Anyone can open these without logging in.
export const SITE_NAV: [href: string, label: string][] = [['/#features', 'Features'], ['/#how-it-works', 'How It Works'], ['/incentives', 'Incentives'], ['/#faq', 'FAQ']];
export const FOOT_NAV: [href: string, label: string][] = [['/incentives', 'Incentives'], ['/how-it-works', 'How it works'], ['/referrals', 'Referrals'], ['/about', 'About']];
/** Pages search engines should list. The blog has no menu link but stays open at its address. /demo isn't listed: it opens the app. */
export const SITE_PAGES = [...FOOT_NAV.map(([href]) => href), '/blog'];

/** The main address is always the home page, for everyone. The app's dashboard is at /overview. */
export const HOME = '/';

const PUBLIC = [HOME, '/demo', ...SITE_PAGES, '/sitemap.xml', '/robots.txt', '/icon.svg'];
export const isPublicPage = (path: string) => PUBLIC.includes(path) || path.startsWith('/blog/');

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.APP_URL || (host ? `https://${host}` : 'http://localhost:3000')).replace(/\/$/, '');
