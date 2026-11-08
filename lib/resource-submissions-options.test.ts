import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeSubmissionLink, validateSubmission } from "./resource-submissions-options.ts";

const good = {
  kind: "blog",
  title: "How we found our first ten customers",
  details: "We spent three months talking to forty shop owners before anyone paid; here is what changed our pitch.",
  linkUrl: "",
  consent: "yes",
};

test("accepts a complete submission for every kind", () => {
  for (const kind of ["news", "blog", "speaker", "investor"]) {
    const result = validateSubmission({ ...good, kind });
    assert.equal(result.ok, true, kind);
  }
});

test("rejects unknown kinds and missing consent", () => {
  assert.equal(validateSubmission({ ...good, kind: "ads" }).ok, false);
  assert.equal(validateSubmission({ ...good, consent: undefined }).ok, false);
});

test("enforces title and details lengths", () => {
  for (const change of [{ title: "Hi" }, { title: "x".repeat(161) }, { details: "Too short." }, { details: "x".repeat(1501) }]) {
    assert.equal(validateSubmission({ ...good, ...change }).ok, false, JSON.stringify(change).slice(0, 40));
  }
});

test("links are optional, normalised, and must be plain web addresses", () => {
  assert.equal(normalizeSubmissionLink(""), null);
  assert.equal(normalizeSubmissionLink("example.com/news"), "https://example.com/news");
  assert.equal(normalizeSubmissionLink("http://gov.in/notice"), "http://gov.in/notice");
  for (const bad of ["javascript:alert(1)", "ftp://files.example.com", "https://user:pass@example.com", "localhost", `https://example.com/${"a".repeat(600)}`]) {
    assert.equal(normalizeSubmissionLink(bad), "invalid", bad.slice(0, 30));
  }
});

test("non-string inputs are treated as empty, not crashing", () => {
  const result = validateSubmission({ kind: ["blog"], title: 42, details: null, consent: true });
  assert.equal(result.ok, false);
});
