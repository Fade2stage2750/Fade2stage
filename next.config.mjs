import { readFileSync } from 'node:fs';

// The app version from package.json (Semantic Versioning), shown in the sidebar.
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_APP_VERSION: version },
  // Tailwind CSS, through its Turbopack loader (see node_modules/next/dist/docs/app/getting-started/css.md).
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'] } } },
};
export default nextConfig;
