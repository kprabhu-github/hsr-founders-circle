import { test } from "node:test";
import assert from "node:assert/strict";
import { getDevBypassRole } from "./dev-bypass.ts";

test("is off unless explicitly set", () => {
  assert.equal(getDevBypassRole({ NODE_ENV: "development" }), null);
  assert.equal(getDevBypassRole({ NODE_ENV: "development", AUTH_DEV_BYPASS: "" }), null);
  assert.equal(getDevBypassRole({ NODE_ENV: "development", AUTH_DEV_BYPASS: "true" }), null);
});

test("accepts admin or member in development", () => {
  assert.equal(getDevBypassRole({ NODE_ENV: "development", AUTH_DEV_BYPASS: "admin" }), "admin");
  assert.equal(getDevBypassRole({ NODE_ENV: "development", AUTH_DEV_BYPASS: " Member " }), "member");
});

test("can never turn on in production", () => {
  assert.equal(getDevBypassRole({ NODE_ENV: "production", AUTH_DEV_BYPASS: "admin" }), null);
  assert.equal(getDevBypassRole({ NODE_ENV: "production", AUTH_DEV_BYPASS: "member" }), null);
});
