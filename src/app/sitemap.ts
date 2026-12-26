import type { MetadataRoute } from 'next';
import { POSTS } from '@/lib/posts';
import { SITE_PAGES, SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...SITE_PAGES, ...POSTS.map((p) => `/blog/${p.slug}`)].map((path) => ({ url: SITE_URL + path }));
}
