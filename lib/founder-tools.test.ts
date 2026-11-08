import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateRunway, checkDpiitEligibility, recommendCompanyType } from "./founder-tools.ts";

// ------------------------------------------------------------- company type

test("recommends a private limited company when the founder plans to raise equity", () => {
  const result = recommendCompanyType({ founders: "two_plus", raiseEquity: "yes", business: "product", stage: "committed" });
  assert.equal(result.primary, "pvt_ltd");
});

test("still recommends private limited for a solo founder who wants to raise, and says why it needs two people", () => {
  const result = recommendCompanyType({ founders: "one", raiseEquity: "maybe", business: "product", stage: "testing" });
  assert.equal(result.primary, "pvt_ltd");
  assert.ok(result.alternatives.includes("opc"));
  assert.match(result.reason, /two/i);
});

test("recommends an LLP for partners who will not raise outside equity", () => {
  const result = recommendCompanyType({ founders: "two_plus", raiseEquity: "no", business: "services", stage: "committed" });
  assert.equal(result.primary, "llp");
});

test("recommends an OPC for a committed solo founder who will not raise", () => {
  const result = recommendCompanyType({ founders: "one", raiseEquity: "no", business: "product", stage: "committed" });
  assert.equal(result.primary, "opc");
});

test("recommends a sole proprietorship for a solo founder still testing the idea", () => {
  const result = recommendCompanyType({ founders: "one", raiseEquity: "no", business: "services", stage: "testing" });
  assert.equal(result.primary, "sole_prop");
  assert.ok(result.alternatives.includes("opc"));
});

// ------------------------------------------------------------- runway

test("calculates runway from cash and net monthly burn", () => {
  const result = calculateRunway({ cash: 1_200_000, monthlyExpenses: 250_000, monthlyRevenue: 50_000 }, new Date("2026-01-15"));
  assert.equal(result.kind, "burning");
  if (result.kind !== "burning") return;
  assert.equal(result.netBurn, 200_000);
  assert.equal(result.months, 6);
  assert.equal(result.status, "watch");
  assert.equal(result.cashOutDate.getMonth(), 6); // July
});

test("flags runway under six months as critical", () => {
  const result = calculateRunway({ cash: 300_000, monthlyExpenses: 100_000, monthlyRevenue: 0 });
  assert.equal(result.kind, "burning");
  if (result.kind === "burning") assert.equal(result.status, "critical");
});

test("treats revenue at or above expenses as cash-flow positive", () => {
  const result = calculateRunway({ cash: 0, monthlyExpenses: 100_000, monthlyRevenue: 100_000 });
  assert.equal(result.kind, "positive");
});

test("rejects negative or non-numeric input", () => {
  assert.equal(calculateRunway({ cash: -1, monthlyExpenses: 10, monthlyRevenue: 0 }).kind, "invalid");
  assert.equal(calculateRunway({ cash: Number.NaN, monthlyExpenses: 10, monthlyRevenue: 0 }).kind, "invalid");
});

// ------------------------------------------------------------- DPIIT

const today = new Date("2026-11-09");
const eligible = { entity: "pvt_ltd", incorporatedOn: "2022-04-01", maxTurnoverCrore: 3, formedBySplitting: false, innovative: true } as const;

test("passes a young, small, innovative private limited company", () => {
  const result = checkDpiitEligibility(eligible, today);
  assert.equal(result.overall, "likely");
  assert.ok(result.checks.every((c) => c.result === "pass"));
});

test("fails a company older than ten years", () => {
  const result = checkDpiitEligibility({ ...eligible, incorporatedOn: "2016-11-08" }, today);
  assert.equal(result.overall, "not_yet");
  assert.equal(result.checks.find((c) => c.key === "age")?.result, "fail");
});

test("fails turnover above the limit", () => {
  const result = checkDpiitEligibility({ ...eligible, maxTurnoverCrore: 250 }, today);
  assert.equal(result.checks.find((c) => c.key === "turnover")?.result, "fail");
});

test("fails a sole proprietorship and an unregistered business on entity type", () => {
  for (const entity of ["sole_prop", "not_registered"] as const) {
    const result = checkDpiitEligibility({ ...eligible, entity }, today);
    assert.equal(result.checks.find((c) => c.key === "entity")?.result, "fail");
  }
});

test("asks a one person company to confirm with Startup India rather than guessing", () => {
  const result = checkDpiitEligibility({ ...eligible, entity: "opc" }, today);
  assert.equal(result.overall, "check");
});

test("fails a business formed by splitting up an existing one", () => {
  const result = checkDpiitEligibility({ ...eligible, formedBySplitting: true }, today);
  assert.equal(result.overall, "not_yet");
});

test("treats an invalid or future incorporation date as a failed age check", () => {
  assert.equal(checkDpiitEligibility({ ...eligible, incorporatedOn: "not-a-date" }, today).checks.find((c) => c.key === "age")?.result, "fail");
  assert.equal(checkDpiitEligibility({ ...eligible, incorporatedOn: "2027-01-01" }, today).checks.find((c) => c.key === "age")?.result, "fail");
});
