// Read helpers for the founder blog. Visibility is decided in one place so a sample
// post can never leak onto the live site.
import { BLOG_CATEGORIES, type BlogBlock, type BlogCategory, type BlogPost } from "./types.ts";

const WORDS_PER_MINUTE = 220;
const RELATED_LIMIT = 3;

/** Posts a visitor may see, newest first. Samples only appear when `showSamples` is true. */
export function visiblePosts(posts: readonly BlogPost[], showSamples: boolean): BlogPost[] {
  return posts
    .filter((p) => p.status === "published" || (showSamples && p.status === "sample"))
    .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function postsInCategory(posts: readonly BlogPost[], category: BlogCategory): BlogPost[] {
  return posts.filter((p) => p.category === category);
}

export function findPost(posts: readonly BlogPost[], slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

export function isBlogCategory(value: string): value is BlogCategory {
  return Object.hasOwn(BLOG_CATEGORIES, value);
}

function blockText(block: BlogBlock): string {
  switch (block.type) {
    case "ul":
    case "ol":
      return block.items.join(" ");
    case "callout":
      return `${block.title} ${block.text}`;
    default:
      return block.text;
  }
}

export function readingMinutes(post: BlogPost): number {
  const words = post.body.map(blockText).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Same category first, then shared tags, then newest. Never includes the post itself. */
export function relatedPosts(post: BlogPost, posts: readonly BlogPost[]): BlogPost[] {
  const score = (p: BlogPost) =>
    (p.category === post.category ? 10 : 0) + p.tags.filter((t) => post.tags.includes(t)).length;
  return posts
    .filter((p) => p.slug !== post.slug)
    .toSorted((a, b) => score(b) - score(a) || b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, RELATED_LIMIT);
}

/** "2026-11-01" -> "1 November 2026", read as a calendar date so time zones can't shift it. */
export function formatPostDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${isoDate}T00:00:00Z`));
}
