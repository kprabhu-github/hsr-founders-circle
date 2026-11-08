import Link from "next/link";
import { ArrowUpRight, BookOpenText, ClipboardList, Mic, NotebookPen, type LucideIcon } from "lucide-react";
import { formatPostDate, readingMinutes } from "@/lib/blog/catalog";
import { BLOG_CATEGORIES, BLOG_CATEGORY_SLUGS, type BlogCategory, type BlogPost } from "@/lib/blog/types";

export const BLOG_PATH = "/resources/blogs";
export const categoryHref = (c: BlogCategory) => `${BLOG_PATH}/category/${c}`;
export const postHref = (p: BlogPost) => `${BLOG_PATH}/${p.slug}`;

export const CATEGORY_ICONS: Record<BlogCategory, LucideIcon> = {
  "field-notes": NotebookPen,
  playbooks: ClipboardList,
  conversations: Mic,
  lessons: BookOpenText,
};

/** Small "Sample" tag so layout examples are never mistaken for real stories. */
export function SampleTag() {
  return <span className="blog-sample-tag">Sample · not a real story</span>;
}

export function PostMeta({ post }: { post: BlogPost }) {
  return (
    <p className="blog-meta">
      <span>{post.author.name}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
      <span aria-hidden="true">·</span>
      <span>{readingMinutes(post)} min read</span>
    </p>
  );
}

export function PostCard({ post, headingLevel = "h3" }: { post: BlogPost; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const Icon = CATEGORY_ICONS[post.category];
  return (
    <article className="blog-card">
      <div className="blog-card-top">
        <span className="blog-card-category"><Icon size={14} aria-hidden="true" />{BLOG_CATEGORIES[post.category].label}</span>
        {post.status === "sample" && <SampleTag />}
      </div>
      <Heading className="blog-card-title">
        <Link href={postHref(post)}>{post.title}</Link>
      </Heading>
      <p className="blog-card-summary">{post.summary}</p>
      <div className="blog-card-foot">
        <PostMeta post={post} />
        <ArrowUpRight size={18} aria-hidden="true" className="blog-card-arrow" />
      </div>
    </article>
  );
}

export function PostGrid({ posts, headingLevel }: { posts: BlogPost[]; headingLevel?: "h2" | "h3" }) {
  return (
    <div className="blog-grid">
      {posts.map((p) => <PostCard key={p.slug} post={p} headingLevel={headingLevel} />)}
    </div>
  );
}

/** Tabs across the categories. `current` is null on the all-stories view. */
export function CategoryNav({ current, counts }: { current: BlogCategory | null; counts: Record<BlogCategory, number> }) {
  return (
    <nav className="blog-cat-nav" aria-label="Blog categories">
      <Link href={`${BLOG_PATH}#stories`} aria-current={current === null ? "page" : undefined}>All stories</Link>
      {BLOG_CATEGORY_SLUGS.map((c) => {
        const Icon = CATEGORY_ICONS[c];
        return (
          <Link key={c} href={categoryHref(c)} aria-current={current === c ? "page" : undefined}>
            <Icon size={14} aria-hidden="true" />{BLOG_CATEGORIES[c].label}<span className="blog-cat-count">{counts[c]}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function categoryCounts(posts: readonly BlogPost[]): Record<BlogCategory, number> {
  return Object.fromEntries(BLOG_CATEGORY_SLUGS.map((c) => [c, posts.filter((p) => p.category === c).length])) as Record<BlogCategory, number>;
}
