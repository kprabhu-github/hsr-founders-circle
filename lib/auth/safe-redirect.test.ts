import { test } from "node:test";
import assert from "node:assert/strict";
import { safeRedirectPath } from "./safe-redirect.ts";

test("keeps same-site paths", () => {
  assert.equal(safeRedirectPath("/admin"), "/admin");
  assert.equal(safeRedirectPath("/member?tab=events"), "/member?tab=events");
});

test("falls back to the member portal when next is missing", () => {
  assert.equal(safeRedirectPath(null), "/member");
  assert.equal(safeRedirectPath(undefined), "/member");
  assert.equal(safeRedirectPath(""), "/member");
});

test("rejects paths that could redirect off-site", () => {
  for (const evil of ["https://evil.example", "//evil.example", "/\\evil.example", "evil", "javascript:alert(1)", "/\tevil", "/a\\b"]) {
    assert.equal(safeRedirectPath(evil), "/member", evil);
  }
});

test("does not bounce back into auth routes", () => {
  assert.equal(safeRedirectPath("/auth/callback?code=x"), "/member");
});
