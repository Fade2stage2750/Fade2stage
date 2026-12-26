// One blog post as a picture card. The lead post is the large one at the top of the blog.
import Link from 'next/link';
import PostCover from './PostCover';
import { minutes, postDate, type Post } from '@/lib/posts';

export const PostMeta = ({ post }: { post: Post }) =>
  <p className="post-meta"><span className="chip">{post.topic}</span><span>{minutes(post)} min read</span><time dateTime={post.date}>{postDate(post.date)}</time></p>;

export default function PostCard({ post, lead = false }: { post: Post; lead?: boolean }) {
  return (
    <article className={`panel post-card${lead ? ' lead' : ''}`}>
      <PostCover post={post} />
      <div>
        <PostMeta post={post} />
        <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
        <p>{post.summary}</p>
        {lead && <span className="btn dark" aria-hidden="true">Read the guide →</span>}
      </div>
    </article>
  );
}
