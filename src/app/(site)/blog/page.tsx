import type { Metadata } from 'next';
import PostCard from '@/components/PostCard';
import { PageHead, TryIt } from '@/components/SiteParts';
import { POSTS } from '@/lib/posts';

export const metadata: Metadata = { title: 'Blog · Fade2stage', description: 'Plain-language guides to film incentives and production money.' };

export default function Page() {
  const lead = POSTS.find((p) => p.featured) ?? POSTS[0];
  return (
    <>
      <PageHead title="Production money, in plain words">Short guides to film incentives, budgets and wrap.</PageHead>
      <section className="posts">
        <PostCard post={lead} lead />
        {POSTS.filter((p) => p !== lead).map((p) => <PostCard key={p.slug} post={p} />)}
      </section>
      <TryIt title="See it on a sample film" />
    </>
  );
}
