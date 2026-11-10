import { test } from "node:test";
import assert from "node:assert/strict";
import { JOURNEY_ITEM_IDS, JOURNEY_STAGES, JOURNEY_STAGE_SLUGS, getJourneyStage } from "./stages.ts";
import { resolveLink, stageResources } from "./links.ts";
import { PUBLIC_PAGE_PATHS } from "../ai-readable/sitemap.ts";
import { programs } from "../content.ts";

const MIN_ITEMS = 3;
const MAX_ITEMS = 7;

test("every stage slug has exactly one stage, in order", () => {
  assert.deepEqual(JOURNEY_STAGES.map((s) => s.slug), [...JOURNEY_STAGE_SLUGS]);
});

test("checklist item ids are unique across all stages", () => {
  const all = JOURNEY_STAGES.flatMap((s) => s.checklist.map((i) => i.id));
  assert.equal(new Set(all).size, all.length);
  assert.equal(JOURNEY_ITEM_IDS.size, all.length);
});

test("every stage has between 3 and 7 checklist items and some questions", () => {
  for (const s of JOURNEY_STAGES) {
    assert.ok(s.checklist.length >= MIN_ITEMS && s.checklist.length <= MAX_ITEMS, `${s.slug} has ${s.checklist.length} items`);
    assert.ok(s.questions.length > 0, `${s.slug} has no questions`);
  }
});

test("every checklist link resolves to existing content", () => {
  for (const s of JOURNEY_STAGES) {
    for (const item of s.checklist) {
      for (const link of item.links) {
        assert.ok(resolveLink(link), `${item.id}: ${JSON.stringify(link)} does not resolve`);
      }
    }
  }
});

test("page links point at public pages", () => {
  const publicPaths = new Set(PUBLIC_PAGE_PATHS);
  for (const s of JOURNEY_STAGES) {
    for (const link of s.checklist.flatMap((i) => i.links)) {
      if (link.kind !== "page") continue;
      const path = link.href.split("#")[0];
      assert.ok(publicPaths.has(path), `${link.href} is not a public page`);
    }
  }
});

test("official links are https", () => {
  for (const s of JOURNEY_STAGES) {
    for (const r of stageResources(s)) {
      if (r.external) assert.match(r.href, /^https:\/\//);
    }
  }
});

test("stages only suggest programs that have launched", () => {
  const launched = new Set(programs.filter((p) => p.launch).map((p) => p.slug));
  for (const s of JOURNEY_STAGES) {
    for (const p of s.programs) assert.ok(launched.has(p), `${s.slug} suggests unlaunched program ${p}`);
  }
});

test("stage resources are de-duplicated", () => {
  for (const s of JOURNEY_STAGES) {
    const hrefs = stageResources(s).map((r) => r.href);
    assert.equal(new Set(hrefs).size, hrefs.length);
  }
});

test("getJourneyStage finds known stages and rejects unknown ones", () => {
  assert.equal(getJourneyStage("fundraising")?.label, "Raising money");
  assert.equal(getJourneyStage("nope"), undefined);
});
