import type { MetadataRoute } from 'next';
import { POSTS } from '@/lib/posts';
import { SITE_NAV, SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...SITE_NAV.map(([href]) => href), ...POSTS.map((p) => `/blog/${p.slug}`)].map((path) => ({ url: SITE_URL + path }));
}
