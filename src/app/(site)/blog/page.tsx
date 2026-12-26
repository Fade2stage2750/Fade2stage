import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/SiteParts';
import { POSTS, postDate } from '@/lib/posts';

export const metadata: Metadata = { title: 'Blog · Fade2stage', description: 'Plain-language guides to film incentives and production money.' };

export default function Page() {
  return (
    <>
      <PageHead paper="green" title="Production money, in plain words">Short guides to film incentives, budgets and wrap.</PageHead>
      <section className="posts">
        {POSTS.map((p) => (
          <article key={p.slug}><time dateTime={p.date}>{postDate(p.date)}</time><div><h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2><p>{p.summary}</p></div></article>
        ))}
      </section>
    </>
  );
}
