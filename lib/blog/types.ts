// Founder blog data model. Posts are typed data (no HTML strings), so the article
// renderer never has to trust markup and nothing needs sanitising.

export type BlogCategory = "field-notes" | "playbooks" | "conversations" | "lessons";

export interface BlogCategoryInfo {
  label: string;
  /** One line shown on the category page and the category cards. */
  description: string;
}

export const BLOG_CATEGORIES: Record<BlogCategory, BlogCategoryInfo> = {
  "field-notes": { label: "Field notes", description: "What happened when a founder tried something real — the messy version, not the polished one." },
  playbooks: { label: "Playbooks", description: "A process a founder actually uses, laid out so you can copy it on Monday." },
  conversations: { label: "Conversations", description: "Interviews with founders and operators about one specific decision." },
  lessons: { label: "Lessons", description: "The mistake, what it cost, and what they'd do differently next time." },
};

export const BLOG_CATEGORY_SLUGS = Object.keys(BLOG_CATEGORIES) as BlogCategory[];

/** One block of article body. Headings get an `id` so they can be linked to. */
export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; id: string; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "quote"; text: string; cite?: string }
  | { type: "callout"; title: string; text: string };

export interface BlogAuthor {
  name: string;
  /** e.g. "Founder, Acme Labs". */
  role: string;
}

/**
 * `published`: approved by the author and shown everywhere.
 * `sample`: layout example only — shown in preview mode with a visible label, never in production.
 */
export type BlogStatus = "published" | "sample";

export interface BlogPost {
  slug: string;
  title: string;
  /** One or two sentences for cards, the article intro and the meta description. */
  summary: string;
  category: BlogCategory;
  author: BlogAuthor;
  /** YYYY-MM-DD. */
  publishedAt: string;
  updatedAt?: string;
  tags: string[];
  status: BlogStatus;
  body: BlogBlock[];
}
