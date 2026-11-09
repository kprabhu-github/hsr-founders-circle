import { test } from "node:test";
import assert from "node:assert/strict";
import { closingSoon, daysUntil, DEFAULT_FILTERS, filterFunders, liveStatus, relatedFunders, sectorOptions, slugify, sortFunders } from "./filter.ts";
import type { Funder } from "./types.ts";

const TODAY = new Date("2026-11-09T10:00:00");

const f = (over: Partial<Funder>): Funder => ({
  slug: "x", name: "X", type: "vc", summary: "", offers: "equity", stages: ["seed"], sectors: ["SaaS"], cheque: null,
  location: "india", city: "Bengaluru", applyUrl: null, websiteUrl: "https://example.org", applications: "rolling",
  deadline: null, cohortNote: null, sourceUrl: "https://example.org", lastChecked: "2026-11-09", ...over,
});

const ALL = [
  f({ slug: "a", name: "Alpha Angels", type: "angel", stages: ["pre-seed"], sectors: ["Fintech"], applications: "rolling" }),
  f({ slug: "b", name: "Beta Accelerator", type: "accelerator", applications: "cohort", deadline: "2026-11-20", stages: ["idea", "pre-seed"], sectors: ["SaaS", "Fintech"] }),
  f({ slug: "c", name: "Gamma Grants", type: "government", applications: "cohort", deadline: "2026-10-01", location: "india", sectors: [] }),
  f({ slug: "d", name: "Delta Global", type: "vc", location: "global", deadline: "2027-03-01", applications: "cohort" }),
];

test("daysUntil counts whole days and ignores bad dates", () => {
  assert.equal(daysUntil("2026-11-09", TODAY), 0);
  assert.equal(daysUntil("2026-11-20", TODAY), 11);
  assert.equal(daysUntil("2026-11-08", TODAY), -1);
  assert.equal(daysUntil("soon", TODAY), null);
  assert.equal(daysUntil(null, TODAY), null);
});

test("liveStatus uses the deadline first, then the published application mode", () => {
  assert.deepEqual(ALL.map((x) => liveStatus(x, TODAY)), ["rolling", "closing-soon", "closed", "open"]);
  assert.equal(liveStatus(f({ applications: "cohort" }), TODAY), "unknown");
});

test("filters combine and search matches every word", () => {
  assert.deepEqual(filterFunders(ALL, { ...DEFAULT_FILTERS, sector: "Fintech" }, TODAY).map((x) => x.slug), ["a", "b"]);
  assert.deepEqual(filterFunders(ALL, { ...DEFAULT_FILTERS, status: "open" }, TODAY).map((x) => x.slug), ["a", "b", "d"]);
  assert.deepEqual(filterFunders(ALL, { ...DEFAULT_FILTERS, status: "closing-soon" }, TODAY).map((x) => x.slug), ["b"]);
  assert.deepEqual(filterFunders(ALL, { ...DEFAULT_FILTERS, location: "global" }, TODAY).map((x) => x.slug), ["d"]);
  assert.deepEqual(filterFunders(ALL, { ...DEFAULT_FILTERS, query: "beta saas" }, TODAY).map((x) => x.slug), ["b"]);
  assert.deepEqual(filterFunders(ALL, { ...DEFAULT_FILTERS, stage: "idea", type: "accelerator" }, TODAY).map((x) => x.slug), ["b"]);
});

test("sorting puts closing soon first and closed last", () => {
  assert.deepEqual(sortFunders(ALL, TODAY).map((x) => x.slug), ["b", "d", "a", "c"]);
  assert.deepEqual(closingSoon(ALL, TODAY).map((x) => x.slug), ["b"]);
});

test("sector options are ordered by use, related funders share traits", () => {
  assert.deepEqual(sectorOptions(ALL, 1), ["Fintech", "SaaS"], "ties sort A–Z");
  assert.deepEqual(sectorOptions([...ALL, f({ slug: "e", sectors: ["SaaS"] })], 1), ["SaaS", "Fintech"], "more used first");
  const many = [...ALL, f({ slug: "e", sectors: ["SaaS"] }), f({ slug: "g", sectors: ["SaaS"] })];
  assert.ok(sectorOptions(many).includes("SaaS"), "kept when 3+ funders share it");
  assert.ok(!sectorOptions(many).includes("Fintech"), "rare sectors left to search");
  assert.equal(relatedFunders(ALL[1], ALL)[0].slug, "a");
  assert.ok(!relatedFunders(ALL[1], ALL).some((x) => x.slug === "b"));
});

test("slugify", () => {
  assert.equal(slugify("NSRCEL @ IIM Bangalore"), "nsrcel-iim-bangalore");
  assert.equal(slugify("Kae Capital & Co."), "kae-capital-and-co");
});
