import { existsSync, readFileSync } from 'node:fs';

// The app version from package.json (Semantic Versioning), shown in the sidebar.
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // An optional photo for the hero (see src/components/HeroScene.tsx).
  env: { NEXT_PUBLIC_APP_VERSION: version, NEXT_PUBLIC_HERO_PHOTO: existsSync(new URL('./public/site/hero.jpg', import.meta.url)) ? '1' : '' },
  redirects: async () => [
    { source: '/film-incentives', destination: '/incentives', permanent: true },
    { source: '/home', destination: '/', permanent: true },
  ],
  // Tailwind CSS, through its Turbopack loader (see node_modules/next/dist/docs/app/getting-started/css.md).
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'] } } },
};
export default nextConfig;
