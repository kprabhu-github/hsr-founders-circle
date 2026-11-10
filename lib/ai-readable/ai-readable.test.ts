import { test } from "node:test";
import assert from "node:assert/strict";
import { absoluteUrl, markdownPath, normalizeSiteUrl } from "./site.ts";
import { codeBlock, inline, link, renderDoc } from "./markdown.ts";
import { MARKDOWN_PAGES, renderMarkdownPage } from "./pages.ts";
import { renderLlmsTxt } from "./llms.ts";
import { API_ENDPOINTS, apiHeaders, handlePublicApi } from "./api.ts";
import { buildOpenApi } from "./openapi.ts";
import { articleJsonLd, eventsJsonLd, serializeJsonLd } from "./json-ld.ts";
import { sitemapEntries } from "./sitemap.ts";
import { FUNDERS } from "../funding/directory.ts";
import { POSTS } from "../blog/posts.ts";
import { EVENTS } from "../events/events.ts";

// Tests run outside `next build`, so preview mode is on and sample content is visible:
// these tests check that samples are clearly labelled wherever they appear.

const NOW = new Date("2026-11-10T06:00:00Z");

test("normalizeSiteUrl keeps only http(s) origins", () => {
  assert.equal(normalizeSiteUrl("https://foundercircle.org.in/"), "https://foundercircle.org.in");
  assert.equal(normalizeSiteUrl("https://example.com/some/path"), "https://example.com");
  assert.equal(normalizeSiteUrl("javascript:alert(1)"), null);
  assert.equal(normalizeSiteUrl("not a url"), null);
  assert.equal(normalizeSiteUrl(undefined), null);
});

test("markdownPath and absoluteUrl map site paths", () => {
  assert.equal(markdownPath("/"), "/index.md");
  assert.equal(markdownPath("/events/"), "/events.md");
  assert.equal(absoluteUrl("/events", "https://x.test"), "https://x.test/events");
});

test("inline escapes Markdown formatting and flattens line breaks", () => {
  assert.equal(inline("a *b* [c](d)\nnext"), "a \\*b\\* \\[c\\](d) next");
});

test("link makes site paths absolute and keeps external URLs", () => {
  assert.match(link("Events", "/events"), /^\[Events\]\(<https?:\/\/[^>]+\/events>\)$/);
  assert.equal(link("Docs", "https://example.com/a b"), "[Docs](<https://example.com/a%20b>)");
});

test("codeBlock fence outlasts backticks in the content", () => {
  const block = codeBlock("use ``` here");
  assert.ok(block.startsWith("````text\n"));
  assert.ok(block.endsWith("\n````"));
});

test("renderDoc drops empty sections and links the web page", () => {
  const doc = renderDoc({ title: "T", summary: "S", path: "/x", sections: ["one", false, null, "", "two"] });
  assert.match(doc, /^# T\n\n> S\n\nWeb page: .*\/x\n\none\n\ntwo\n$/);
});

test("every listed Markdown page renders", () => {
  for (const page of MARKDOWN_PAGES) {
    const md = renderMarkdownPage(page.path, NOW);
    assert.ok(md, `no Markdown for ${page.path}`);
    assert.ok(md.startsWith("# "), `${page.path} has no title`);
  }
});

test("unknown pages and slugs have no Markdown copy", () => {
  assert.equal(renderMarkdownPage("/member", NOW), null);
  assert.equal(renderMarkdownPage("/admin", NOW), null);
  assert.equal(renderMarkdownPage("/resources/funding/no-such-funder", NOW), null);
  assert.equal(renderMarkdownPage("/resources/funding/../../etc", NOW), null);
});

test("funder pages carry the official source and check date", () => {
  const f = FUNDERS[0];
  const md = renderMarkdownPage(`/resources/funding/${f.slug}`, NOW) ?? "";
  assert.ok(md.includes(f.sourceUrl.replace(/\s/g, "%20")));
  assert.ok(md.includes(f.lastChecked));
});

test("sample events and posts are labelled as samples in Markdown", () => {
  assert.match(renderMarkdownPage("/events", NOW) ?? "", /Sample event for layout only/);
  const sample = POSTS.find((p) => p.status === "sample");
  if (sample) assert.match(renderMarkdownPage(`/resources/blogs/${sample.slug}`, NOW) ?? "", /sample post/i);
});

test("llms.txt lists every Markdown page and the API", () => {
  const txt = renderLlmsTxt();
  assert.ok(txt.startsWith("# Founder Circle\n\n> "));
  for (const page of MARKDOWN_PAGES) assert.ok(txt.includes(markdownPath(page.path)), `missing ${page.path}`);
  assert.ok(txt.includes("/api/public/v1/openapi.json"));
});

test("API returns enveloped lists", () => {
  const res = handlePublicApi(["circles"], {}, NOW);
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.ok(Array.isArray(res.body.data));
  assert.equal(res.body.meta?.total, (res.body.data as unknown[]).length);
});

test("API funders filter, paginate and validate", () => {
  const all = handlePublicApi(["funders"], { limit: "100" }, NOW);
  assert.equal(all.body.meta?.total, FUNDERS.length);

  const page2 = handlePublicApi(["funders"], { limit: "5", page: "2" }, NOW);
  assert.equal((page2.body.data as { slug: string }[])[0].slug, FUNDERS[5].slug);

  const vcs = handlePublicApi(["funders"], { type: "vc" }, NOW);
  assert.ok((vcs.body.data as { type: string }[]).every((f) => f.type === "vc"));

  const bad = handlePublicApi(["funders"], { type: "bank" }, NOW);
  assert.equal(bad.status, 400);
  assert.equal(bad.body.success, false);
  assert.match(bad.body.error ?? "", /type/);

  assert.equal(handlePublicApi(["funders"], { limit: "1000" }, NOW).status, 400);
});

test("API single funder and unknown routes", () => {
  assert.equal(handlePublicApi(["funders", FUNDERS[0].slug], {}, NOW).status, 200);
  assert.equal(handlePublicApi(["funders", "nope"], {}, NOW).status, 404);
  assert.equal(handlePublicApi(["members"], {}, NOW).status, 404);
  assert.equal(handlePublicApi(["events", "x"], {}, NOW).status, 404);
  assert.equal(handlePublicApi([], {}, NOW).status, 404);
});

test("API events flag samples and validate period", () => {
  const res = handlePublicApi(["events"], { period: "all" }, NOW);
  const data = res.body.data as { isSample: boolean; slug: string }[];
  for (const e of data) {
    const source = EVENTS.find((x) => x.slug === e.slug);
    assert.equal(e.isSample, source?.status === "sample");
  }
  assert.equal(handlePublicApi(["events"], { period: "soon" }, NOW).status, 400);
});

test("API search needs a query", () => {
  assert.equal(handlePublicApi(["search"], {}, NOW).status, 400);
  const res = handlePublicApi(["search"], { q: "funding" }, NOW);
  assert.equal(res.status, 200);
  assert.ok((res.body.data as unknown[]).length > 0);
});

test("OpenAPI lists every endpoint", () => {
  const spec = buildOpenApi() as { paths: Record<string, unknown> };
  assert.deepEqual(Object.keys(spec.paths), API_ENDPOINTS.map((e) => e.path));
});

test("JSON-LD escapes < so data can't close the script tag", () => {
  assert.equal(serializeJsonLd({ a: "</script><b>" }), '{"a":"\\u003c/script>\\u003cb>"}');
});

test("JSON-LD is never produced for sample content", () => {
  const samplePost = POSTS.find((p) => p.status === "sample");
  if (samplePost) assert.equal(articleJsonLd(samplePost), null);
  assert.deepEqual(eventsJsonLd(EVENTS.filter((e) => e.status === "sample")), []);
  const published = { ...EVENTS[0], status: "published" as const };
  const [ld] = eventsJsonLd([published]);
  assert.equal(ld.startDate, `${published.date}T${published.start}:00+05:30`);
});

test("sitemap has public pages only and no samples", () => {
  const urls = sitemapEntries().map((e) => new URL(e.url).pathname);
  assert.ok(urls.includes("/"));
  assert.ok(urls.some((u) => u.startsWith("/resources/funding/")));
  assert.ok(!urls.some((u) => /^\/(member|admin|login|api)(\/|$)/.test(u)));
  for (const p of POSTS.filter((x) => x.status === "sample")) assert.ok(!urls.includes(`/resources/blogs/${p.slug}`));
  assert.equal(new Set(urls).size, urls.length, "duplicate sitemap URLs");
});

test("API search leaves out sign-in and member pages", () => {
  for (const q of ["log in", "member portal"]) {
    const urls = (handlePublicApi(["search"], { q }, NOW).body.data as { url: string }[]).map((r) => new URL(r.url).pathname);
    assert.ok(!urls.includes("/login") && !urls.includes("/member"), `private page in results for "${q}"`);
  }
});

test("only successful API responses are cached", () => {
  assert.match(apiHeaders(200)["Cache-Control"], /s-maxage=300/);
  assert.equal(apiHeaders(400)["Cache-Control"], "no-store");
  assert.equal(apiHeaders(404)["Cache-Control"], "no-store");
});
