import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TryIt } from '@/components/SiteParts';
import { POSTS, postBySlug, postDate } from '@/lib/posts';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  return post ? { title: `${post.title} · Fade2stage`, description: post.summary } : {};
}

export default async function Page({ params }: Props) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  return (
    <>
      <article className="prose post" data-paper="green">
        <Link href="/blog">All posts</Link>
        <h1>{post.title}</h1>
        <time dateTime={post.date}>{postDate(post.date)}</time>
        {post.body.map((b, i) => 'h' in b ? <h2 key={i}>{b.h}</h2> : 'p' in b ? <p key={i}>{b.p}</p> : <ul key={i} className="site-list">{b.list.map((l) => <li key={l}>{l}</li>)}</ul>)}
      </article>
      <TryIt title="See it on a sample film" />
    </>
  );
}
