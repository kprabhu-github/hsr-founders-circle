import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { CtaBand } from "@/components/PageSections";
import { BLOG_PATH, CATEGORY_ICONS, CategoryNav, PostGrid, categoryCounts } from "@/components/blog/BlogParts";
import { isBlogCategory, postsInCategory } from "@/lib/blog/catalog";
import { SITE_POSTS } from "@/lib/blog/site";
import { BLOG_CATEGORIES, BLOG_CATEGORY_SLUGS } from "@/lib/blog/types";
import SurrealArt from "@/components/SurrealArt";

type Params = { category: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return BLOG_CATEGORY_SLUGS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { category } = await params;
  if (!isBlogCategory(category)) return {};
  const info = BLOG_CATEGORIES[category];
  return { title: `${info.label} · Founder Blogs`, description: info.description };
}

export default async function BlogCategoryPage({ params }: { params: Promise<Params> }) {
  const { category } = await params;
  if (!isBlogCategory(category)) notFound();
  const info = BLOG_CATEGORIES[category];
  const posts = postsInCategory(SITE_POSTS, category);
  const Icon = CATEGORY_ICONS[category];

  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/resources">Resources</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href={BLOG_PATH}>Founder blogs</Link><ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{info.label}</span>
        </nav>
        <header className="page-heading has-art blog-category-heading">
          <span className="eyebrow">FOUNDER BLOGS · CATEGORY</span>
          <h1><span className="blog-category-icon"><Icon size={28} aria-hidden="true" /></span>{info.label}</h1>
          <p>{info.description}</p>
          <SurrealArt name="writing" className="heading-art" />
        </header>
        <CategoryNav current={category} counts={categoryCounts(SITE_POSTS)} />

        <section className="blog-section" aria-label={`${info.label} stories`}>
          {posts.length > 0 ? (
            <PostGrid posts={posts} headingLevel="h2" />
          ) : (
            <EmptyState
              Icon={Icon}
              art="writing"
              eyebrow="STORIES"
              title={`No ${info.label.toLowerCase()} published yet`}
              body="Stories appear here once their authors have approved them. If you've lived one, an editor can help you write it."
              points={["Every story goes live only after its author approves it", "An editor can help you shape it, no writing experience needed"]}
              actionHref={`${BLOG_PATH}#contribute`}
              actionLabel="Pitch a story"
            />
          )}
        </section>
      </div>
      <CtaBand title={<>Your lesson could save <span>someone months.</span></>} body="Pitch a story — it takes a few minutes." href={`${BLOG_PATH}#contribute`} label="Pitch a story" />
    </div>
  );
}
