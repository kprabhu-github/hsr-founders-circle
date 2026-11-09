import { test } from "node:test";
import assert from "node:assert/strict";
import { editionLabel, normalizeShortlist, pageItems, pageRange, shortlistLabels } from "./display.ts";

test("edition labels drop the programme name and year", () => {
  assert.equal(editionLabel("Conquest '26 · Top 300"), "Top 300");
  assert.equal(editionLabel("Conquest '24 · Pan India Top 35"), "Pan India Top 35");
  assert.equal(editionLabel("Conquest '25"), null);
  assert.equal(editionLabel("Something else"), null);
});

test("shortlist labels are de-duplicated across years and skip bare years", () => {
  assert.deepEqual(shortlistLabels(["Conquest '24", "Conquest '24 · Top 300", "Conquest '26", "Conquest '26 · Top 300", "Conquest '26 · Cohort"]), ["Top 300", "Cohort"]);
  assert.deepEqual(shortlistLabels(["Conquest '25"]), []);
});

test("shortlist filter accepts labels and old stored tags, rejects anything else", () => {
  assert.equal(normalizeShortlist("Top 300"), "Top 300");
  assert.equal(normalizeShortlist("Conquest '26 · Top 300"), "Top 300");
  assert.equal(normalizeShortlist(""), null);
  assert.equal(normalizeShortlist(undefined), null);
  assert.equal(normalizeShortlist("Top%"), null);
  assert.equal(normalizeShortlist("x'; DROP"), null);
});

test("page items keep first, last and neighbours, with gaps", () => {
  assert.deepEqual(pageItems(1, 1), []);
  assert.deepEqual(pageItems(1, 5), [1, 2, "gap", 5]);
  assert.deepEqual(pageItems(3, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageItems(1, 139), [1, 2, "gap", 139]);
  assert.deepEqual(pageItems(70, 139), [1, "gap", 69, 70, 71, "gap", 139]);
  assert.deepEqual(pageItems(139, 139), [1, "gap", 138, 139]);
  assert.deepEqual(pageItems(4, 139), [1, 2, 3, 4, 5, "gap", 139]);
});

test("page range reports what is on screen", () => {
  assert.deepEqual(pageRange(1, 24, 3316), { from: 1, to: 24 });
  assert.deepEqual(pageRange(2, 24, 3316), { from: 25, to: 48 });
  assert.deepEqual(pageRange(139, 24, 3316), { from: 3313, to: 3316 });
  assert.deepEqual(pageRange(1, 24, 0), { from: 0, to: 0 });
});
