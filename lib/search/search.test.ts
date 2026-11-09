import { test } from "node:test";
import assert from "node:assert/strict";
import { indexEntries, normalize, search, type SearchEntry } from "./rank.ts";
import { getSearchIndex } from "./entries.ts";

const E = (kind: SearchEntry["kind"], title: string, description = "", keywords = ""): SearchEntry => ({ kind, title, href: `/${normalize(title).replace(/ /g, "-")}`, description, keywords });
const INDEX = indexEntries([
  E("page", "Funding directory", "VCs, angels and accelerators", "investors"),
  E("funder", "Antler India", "Pre-seed venture capital", "Venture capital Pre-seed saas"),
  E("tool", "Round dilution calculator", "Who owns what after the round", "Prepare the raise esop"),
  E("tool", "Raise and runway model", "Burn, runway and break-even"),
  E("page", "Events", "Gatherings and how they work"),
  E("program", "Founder Hot Seat", "One founder shares a real challenge"),
]);
const titles = (q: string) => search(INDEX, q).map((r) => r.title);

test("search: suggests while typing (last word is a prefix)", () => {
  assert.deepEqual(titles("ant"), ["Antler India"]);
  assert.equal(titles("dilu")[0], "Round dilution calculator");
  assert.equal(titles("hot s")[0], "Founder Hot Seat");
});

test("search: every word must match, and title matches beat description matches", () => {
  assert.deepEqual(titles("runway events"), []);
  const r = titles("runway");
  assert.equal(r[0], "Raise and runway model");
});

test("search: synonyms and normalisation help founders find things", () => {
  assert.ok(titles("vc").includes("Antler India"), "vc finds venture capital");
  assert.ok(titles("investors").includes("Funding directory"));
  assert.equal(normalize("  Start-up & ₹ Café "), "start up and cafe");
});

test("search: empty, junk and huge queries are safe", () => {
  assert.deepEqual(search(INDEX, ""), []);
  assert.deepEqual(search(INDEX, "!!! ???"), []);
  assert.doesNotThrow(() => search(INDEX, "a ".repeat(10_000)));
  assert.equal(search(INDEX, "a", 2).length <= 2, true);
});

test("search index: covers the real site and every result points at a site path", () => {
  const index = getSearchIndex();
  for (const kind of ["page", "tool", "funder"] as const) assert.ok(index.some((e) => e.kind === kind), kind);
  assert.ok(index.every((e) => e.href.startsWith("/") && !e.href.startsWith("//")));
  assert.equal(search(index, "circle connect")[0]?.href, "/programs/circle-connect");
  assert.equal(search(index, "dilution")[0]?.href, "/resources/tools/dilution");
});
