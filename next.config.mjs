/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Tailwind CSS, through its Turbopack loader (see node_modules/next/dist/docs/app/getting-started/css.md).
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'] } } },
  // PGlite is the local-only database. Load it as a normal package, and leave it out of hosted builds.
  serverExternalPackages: ['@electric-sql/pglite'],
  ...(process.env.VERCEL ? { outputFileTracingExcludes: { '/*': ['node_modules/@electric-sql/**'] } } : {}),
};
export default nextConfig;
