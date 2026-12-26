import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PostCard, { PostMeta } from '@/components/PostCard';
import PostCover from '@/components/PostCover';
import { TryIt } from '@/components/SiteParts';
import { POSTS, postBySlug } from '@/lib/posts';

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
      <article className="prose post">
        <Link href="/blog">All posts</Link>
        <h1>{post.title}</h1>
        <PostMeta post={post} />
        <PostCover post={post} />
        {post.body.map((b, i) => 'h' in b ? <h2 key={i}>{b.h}</h2> : 'p' in b ? <p key={i}>{b.p}</p> : <ul key={i} className="site-list">{b.list.map((l) => <li key={l}>{l}</li>)}</ul>)}
      </article>
      <section className="posts" aria-labelledby="next"><h2 id="next">Read next</h2>{POSTS.filter((p) => p !== post).slice(0, 2).map((p) => <PostCard key={p.slug} post={p} />)}</section>
      <TryIt title="See it on a sample film" />
    </>
  );
}
