import { test } from "node:test";
import assert from "node:assert/strict";
import { isPlanActive } from "./plans-rules.ts";

const NOW = new Date("2026-11-09T12:00:00Z");
const d = (s: string) => new Date(s);

test("plans: active only between start and end, and never once revoked", () => {
  assert.equal(isPlanActive({ starts_at: d("2026-01-01"), ends_at: null, revoked_at: null }, NOW), true);
  assert.equal(isPlanActive({ starts_at: d("2026-01-01"), ends_at: d("2027-01-01"), revoked_at: null }, NOW), true);
  assert.equal(isPlanActive({ starts_at: d("2025-01-01"), ends_at: d("2026-01-01"), revoked_at: null }, NOW), false, "expired");
  assert.equal(isPlanActive({ starts_at: d("2026-12-01"), ends_at: null, revoked_at: null }, NOW), false, "not started");
  assert.equal(isPlanActive({ starts_at: d("2026-01-01"), ends_at: null, revoked_at: d("2026-06-01") }, NOW), false, "revoked");
  assert.equal(isPlanActive({ starts_at: d("2026-01-01"), ends_at: NOW, revoked_at: null }, NOW), false, "ends exactly now");
});
