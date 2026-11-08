import { test } from "node:test";
import assert from "node:assert/strict";
import { POSTS } from "./posts.ts";
import { findPost, isBlogCategory, postsInCategory, readingMinutes, relatedPosts, visiblePosts, formatPostDate } from "./catalog.ts";
import { BLOG_CATEGORIES, type BlogPost } from "./types.ts";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const make = (over: Partial<BlogPost>): BlogPost => ({
  slug: "a", title: "A", summary: "A summary", category: "lessons", author: { name: "N", role: "R" },
  publishedAt: "2026-01-01", tags: [], status: "published", body: [{ type: "p", text: "one two three" }], ...over,
});

test("every post has a unique, URL-safe slug and a valid category and date", () => {
  const slugs = POSTS.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const p of POSTS) {
    assert.match(p.slug, SLUG, p.slug);
    assert.ok(p.category in BLOG_CATEGORIES, `${p.slug}: category`);
    assert.match(p.publishedAt, DATE, p.slug);
    if (p.updatedAt) assert.match(p.updatedAt, DATE, p.slug);
    assert.ok(p.body.length > 0, `${p.slug}: empty body`);
  }
});

test("heading ids are URL-safe and unique within a post", () => {
  for (const p of POSTS) {
    const ids = p.body.flatMap((b) => (b.type === "h2" ? [b.id] : []));
    assert.equal(new Set(ids).size, ids.length, p.slug);
    for (const id of ids) assert.match(id, SLUG, `${p.slug}: ${id}`);
  }
});

test("sample posts are hidden unless samples are switched on", () => {
  const posts = [make({ slug: "real" }), make({ slug: "demo", status: "sample" })];
  assert.deepEqual(visiblePosts(posts, false).map((p) => p.slug), ["real"]);
  assert.deepEqual(visiblePosts(posts, true).map((p) => p.slug).sort(), ["demo", "real"]);
});

test("sample posts are clearly marked as samples", () => {
  for (const p of POSTS.filter((x) => x.status === "sample")) {
    assert.ok(p.slug.startsWith("sample-"), `${p.slug}: sample slugs start with "sample-"`);
    assert.equal(p.author.name, "Sample author", p.slug);
  }
});

test("visible posts are newest first", () => {
  const posts = [make({ slug: "old", publishedAt: "2026-01-01" }), make({ slug: "new", publishedAt: "2026-03-01" })];
  assert.deepEqual(visiblePosts(posts, false).map((p) => p.slug), ["new", "old"]);
});

test("category helpers", () => {
  assert.ok(isBlogCategory("playbooks"));
  assert.ok(!isBlogCategory("toString"));
  assert.ok(!isBlogCategory("news"));
  const posts = [make({ slug: "a", category: "playbooks" }), make({ slug: "b", category: "lessons" })];
  assert.deepEqual(postsInCategory(posts, "playbooks").map((p) => p.slug), ["a"]);
  assert.equal(findPost(posts, "b")?.slug, "b");
  assert.equal(findPost(posts, "missing"), undefined);
});

test("related posts prefer the same category and exclude the post itself", () => {
  const base = make({ slug: "base", category: "lessons", tags: ["Hiring"] });
  const posts = [base, make({ slug: "tag", category: "playbooks", tags: ["Hiring"] }), make({ slug: "cat", category: "lessons" })];
  assert.deepEqual(relatedPosts(base, posts).map((p) => p.slug), ["cat", "tag"]);
});

test("reading time is at least one minute", () => {
  assert.equal(readingMinutes(make({})), 1);
  assert.equal(readingMinutes(make({ body: [{ type: "p", text: "word ".repeat(660) }] })), 3);
});

test("dates format as calendar dates", () => {
  assert.equal(formatPostDate("2026-11-01"), "1 November 2026");
});
