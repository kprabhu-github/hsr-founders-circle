import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Info, UserRound } from "lucide-react";
import { CtaBand } from "@/components/PageSections";
import { BLOG_PATH, CATEGORY_ICONS, PostGrid, PostMeta, categoryHref } from "@/components/blog/BlogParts";
import PostBody from "@/components/blog/PostBody";
import JsonLd from "@/components/JsonLd";
import { articleJsonLd } from "@/lib/ai-readable/json-ld";
import { findPost, formatPostDate, relatedPosts } from "@/lib/blog/catalog";
import { SITE_POSTS } from "@/lib/blog/site";
import { BLOG_CATEGORIES } from "@/lib/blog/types";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return SITE_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const post = findPost(SITE_POSTS, (await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    authors: [{ name: post.author.name }],
    // Samples are layout examples: keep them out of search results even on a preview deployment.
    robots: post.status === "sample" ? { index: false, follow: false } : undefined,
    openGraph: { type: "article", title: post.title, description: post.summary, publishedTime: post.publishedAt, modifiedTime: post.updatedAt },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const post = findPost(SITE_POSTS, (await params).slug);
  if (!post) notFound();
  const category = BLOG_CATEGORIES[post.category];
  const Icon = CATEGORY_ICONS[post.category];
  const headings = post.body.flatMap((b) => (b.type === "h2" ? [b] : []));
  const related = relatedPosts(post, SITE_POSTS);

  return (
    <div className="page-shell page-shell-full">
      <JsonLd data={articleJsonLd(post)} />
      <article className="container blog-article">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/resources">Resources</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href={BLOG_PATH}>Founder blogs</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href={categoryHref(post.category)}>{category.label}</Link><ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{post.title}</span>
        </nav>

        <header className="blog-article-head">
          <Link href={categoryHref(post.category)} className="blog-card-category"><Icon size={14} aria-hidden="true" />{category.label}</Link>
          <h1>{post.title}</h1>
          <p className="blog-lead">{post.summary}</p>
          <PostMeta post={post} />
          {post.updatedAt && <p className="blog-updated">Updated <time dateTime={post.updatedAt}>{formatPostDate(post.updatedAt)}</time></p>}
          {post.status === "sample" && (
            <p className="blog-sample-banner" role="note">
              <Info size={16} aria-hidden="true" />
              <span><strong>Sample article.</strong> This shows how a story will be laid out. It isn&rsquo;t a real founder&rsquo;s story and only appears in preview, never on the live site.</span>
            </p>
          )}
        </header>

        <div className="blog-article-layout">
          <PostBody blocks={post.body} />
          <aside className="blog-article-aside" aria-label="About this article">
            {headings.length > 1 && (
              <nav className="blog-toc" aria-label="On this page">
                <h2>On this page</h2>
                <ol>{headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
              </nav>
            )}
            {post.tags.length > 0 && (
              <div className="blog-tags">
                <h2>Topics</h2>
                <ul>{post.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            )}
          </aside>
        </div>

        <footer className="blog-author">
          <span className="blog-author-avatar"><UserRound size={22} aria-hidden="true" /></span>
          <div>
            <span className="blog-author-label">Written by</span>
            <strong>{post.author.name}</strong>
            <span>{post.author.role}</span>
          </div>
        </footer>

        {related.length > 0 && (
          <section className="blog-related" aria-labelledby="related-heading">
            <h2 id="related-heading">Keep reading</h2>
            <PostGrid posts={related} />
          </section>
        )}
      </article>
      <CtaBand title={<>Have a story with <span>a real lesson?</span></>} body="An editor will help you shape it. You don't need to have written anything before." href={`${BLOG_PATH}#contribute`} label="Pitch a story" />
    </div>
  );
}
