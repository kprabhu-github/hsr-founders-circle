import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_PROGRESS, parseProgress } from "./progress.ts";
import { renderJourneyMarkdown } from "../ai-readable/journey-markdown.ts";
import { JOURNEY_STAGES } from "./stages.ts";

test("empty, missing or broken storage gives empty progress", () => {
  assert.deepEqual(parseProgress(null), EMPTY_PROGRESS);
  assert.deepEqual(parseProgress(""), EMPTY_PROGRESS);
  assert.deepEqual(parseProgress("{not json"), EMPTY_PROGRESS);
  assert.deepEqual(parseProgress("42"), EMPTY_PROGRESS);
  assert.deepEqual(parseProgress("null"), EMPTY_PROGRESS);
});

test("keeps a known stage and known items, once each", () => {
  const raw = JSON.stringify({ stage: "validation", done: ["validation-unit-economics", "validation-unit-economics", "idea-risks"] });
  assert.deepEqual(parseProgress(raw), { stage: "validation", done: ["validation-unit-economics", "idea-risks"] });
});

test("drops unknown stages, unknown items and non-strings", () => {
  const raw = JSON.stringify({ stage: "unicorn", done: ["made-up", 7, null, "idea-risks"] });
  assert.deepEqual(parseProgress(raw), { stage: null, done: ["idea-risks"] });
});

test("ignores a done list that isn't an array", () => {
  assert.deepEqual(parseProgress(JSON.stringify({ stage: "team", done: "idea-risks" })), { stage: "team", done: [] });
});

test("every stage and the index have a Markdown copy; unknown paths have none", () => {
  assert.match(renderJourneyMarkdown("/resources/journey") ?? "", /^# Founder journey/);
  for (const s of JOURNEY_STAGES) {
    const md = renderJourneyMarkdown(`/resources/journey/${s.slug}`) ?? "";
    assert.ok(md.includes(s.label), s.slug);
    for (const item of s.checklist) assert.ok(md.includes(item.title), `${s.slug}: ${item.id}`);
  }
  assert.equal(renderJourneyMarkdown("/resources/journey/nope"), null);
  assert.equal(renderJourneyMarkdown("/resources/journey/idea/extra"), null);
});
