import { test } from "node:test";
import assert from "node:assert/strict";
import { DIRECTORY_LAST_CHECKED, FUNDERS } from "./directory.ts";
import { STAGE_LABELS, TYPE_LABELS } from "./types.ts";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

test("every funder has a unique, URL-safe slug", () => {
  const slugs = FUNDERS.map((f) => f.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of slugs) assert.match(s, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("every funder has a published way to apply and an official source", () => {
  for (const f of FUNDERS) {
    for (const url of [f.applyUrl, f.websiteUrl, f.sourceUrl]) {
      assert.ok(url && /^https?:\/\/[^\s]+$/.test(url), `${f.name}: bad URL ${url}`);
    }
  }
});

test("types, stages and dates are valid", () => {
  assert.match(DIRECTORY_LAST_CHECKED, DATE);
  for (const f of FUNDERS) {
    assert.ok(f.type in TYPE_LABELS, f.name);
    for (const s of f.stages) assert.ok(s in STAGE_LABELS, `${f.name}: ${s}`);
    assert.match(f.lastChecked, DATE, f.name);
    if (f.deadline) assert.match(f.deadline, DATE, f.name);
    assert.ok(f.summary.length > 20 && f.summary.length < 400, `${f.name}: summary length`);
  }
});
