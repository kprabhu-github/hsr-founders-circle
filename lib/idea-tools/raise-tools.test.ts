import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRaiseModel, MODEL_MONTHS, type RaiseModelInput } from "./raise-model.ts";
import { calculateDilution, type DilutionInput } from "./dilution.ts";
import { DATA_ROOM_ITEMS, itemsForStage, summariseDataRoom } from "./data-room.ts";
import { emptyWorkspace, isWorkspaceEmpty, parseWorkspace, withSection } from "./raise-workspace.ts";
import { RAISE_KIT_STAGES, stageProgress, toolProgress } from "./raise-kit.ts";
import { IDEA_TOOLS } from "./registry.ts";

// ------------------------------------------------------------- raise model

const MODEL: RaiseModelInput = {
  cashToday: 1_000_000, raiseAmount: 0, raiseMonth: 1, monthlyRevenue: 0,
  growthYear1Pct: 0, growthLaterPct: 0, grossMarginPct: 100, monthlyCosts: 100_000, costGrowthPct: 0,
};

test("raise model: flat burn with no raise runs out in the right month", () => {
  const r = buildRaiseModel(MODEL);
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.equal(r.months.length, MODEL_MONTHS);
  assert.equal(r.months[9].cash, 0); // 10 months of ₹1L from ₹10L
  assert.equal(r.runOutMonth, 11);
  assert.equal(r.runOutMonthWithoutRaise, 11);
  assert.deepEqual(r.peakBurn, { amount: 100_000, month: 1 });
  assert.equal(r.breakEvenMonth, null);
  assert.equal(r.endingCash, 1_000_000 - 36 * 100_000);
});

test("raise model: the raise lands in its month and extends runway", () => {
  const r = buildRaiseModel({ ...MODEL, raiseAmount: 3_000_000, raiseMonth: 6 });
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.equal(r.months[4].cash, 500_000);
  assert.equal(r.months[5].cash, 3_400_000);
  assert.equal(r.runOutMonth, null);
  assert.equal(r.runOutMonthWithoutRaise, 11);
  assert.deepEqual(r.lowPoint, { cash: 400_000, month: 36 });
});

test("raise model: break-even is the start of the last cash-positive run", () => {
  // Gross profit starts at ₹50k and doubles... use 10% growth: crosses ₹1L costs after ~8 months.
  const r = buildRaiseModel({ ...MODEL, monthlyRevenue: 50_000, growthYear1Pct: 10, growthLaterPct: 2 });
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.equal(r.breakEvenMonth, 9); // 50k × 1.1^8 ≈ 107k
  assert.ok(r.months.slice(8).every((m) => m.netBurn <= 0));
  assert.ok(r.months[7].netBurn > 0);
  assert.equal(r.revenueByYear[0], r.months.slice(0, 12).reduce((s, m) => s + m.revenue, 0));
});

test("raise model: rejects bad inputs", () => {
  assert.equal(buildRaiseModel({ ...MODEL, monthlyCosts: 0 }).kind, "invalid");
  assert.equal(buildRaiseModel({ ...MODEL, grossMarginPct: 120 }).kind, "invalid");
  assert.equal(buildRaiseModel({ ...MODEL, growthYear1Pct: 80 }).kind, "invalid");
  assert.equal(buildRaiseModel({ ...MODEL, raiseMonth: 0 }).kind, "invalid");
  assert.equal(buildRaiseModel({ ...MODEL, raiseMonth: 2.5 }).kind, "invalid");
  assert.equal(buildRaiseModel({ ...MODEL, cashToday: Number.NaN }).kind, "invalid");
});

// ------------------------------------------------------------- dilution

const ROUND: DilutionInput = {
  preMoney: 80_000_000, raiseAmount: 20_000_000, foundersPct: 100, poolPct: 0, targetPoolPct: 0,
  convertibleAmount: 0, valuationCap: 0, discountPct: 0, sharesToday: 0,
};

const after = (r: ReturnType<typeof calculateDilution>, key: string) => (r.kind === "ok" ? r.holdings.find((h) => h.key === key)?.after : undefined);

test("dilution: a plain round gives investors raise ÷ post-money", () => {
  const r = calculateDilution(ROUND);
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.equal(r.postMoney, 100_000_000);
  assert.equal(after(r, "investors"), 20);
  assert.equal(after(r, "founders"), 80);
  assert.equal(r.foundersDilutionPts, 20);
  assert.equal(r.effectivePreMoney, 80_000_000);
  assert.equal(r.perShare, null);
});

test("dilution: pool top-up comes out of the pre-money", () => {
  const r = calculateDilution({ ...ROUND, foundersPct: 95, poolPct: 5, targetPoolPct: 10 });
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.equal(after(r, "pool"), 10);
  assert.equal(after(r, "investors"), 20);
  assert.equal(after(r, "founders"), 70);
  assert.equal(r.poolTopUpPct, 6.32); // the old 5% pool is diluted too, so the top-up is bigger than 5 points
  assert.equal(r.effectivePreMoney, 73_684_211); // ₹8 cr × 0.7/0.76
});

test("dilution: a capped SAFE converts at the cap when the cap is lower", () => {
  // ₹50L at a ₹4 cr cap into an ₹8 cr pre-money: roughly double the shares of the round price.
  const r = calculateDilution({ ...ROUND, convertibleAmount: 5_000_000, valuationCap: 40_000_000, sharesToday: 100_000 });
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.equal(r.convertedAt, "cap");
  assert.equal(after(r, "investors"), 20);
  // Cap price = 4cr / 1L shares = ₹400 → 12,500 shares; all holdings sum to 100%.
  const total = r.holdings.reduce((s, h) => s + h.after, 0);
  assert.ok(Math.abs(total - 100) < 0.05);
  assert.ok(r.perShare && r.perShare.totalSharesAfter > 112_500);
  assert.equal(r.holdings.find((h) => h.key === "convertible")?.after, roundPct(12_500, r.perShare!.totalSharesAfter));
});

test("dilution: an uncapped note with a discount converts at the discount", () => {
  const r = calculateDilution({ ...ROUND, convertibleAmount: 4_000_000, discountPct: 20 });
  assert.equal(r.kind === "ok" && r.convertedAt, "discount");
});

test("dilution: rejects impossible terms", () => {
  assert.equal(calculateDilution({ ...ROUND, preMoney: 0 }).kind, "invalid");
  assert.equal(calculateDilution({ ...ROUND, foundersPct: 90, poolPct: 20 }).kind, "invalid");
  assert.equal(calculateDilution({ ...ROUND, targetPoolPct: 85 }).kind, "invalid");
  assert.equal(calculateDilution({ ...ROUND, convertibleAmount: 90_000_000 }).kind, "invalid");
  assert.equal(calculateDilution({ ...ROUND, discountPct: 100 }).kind, "invalid");
});

function roundPct(shares: number, total: number): number {
  return Math.round((shares / total) * 10_000) / 100;
}

// ------------------------------------------------------------- data room

test("data room: seed asks for more than pre-seed, and ids are unique", () => {
  assert.ok(itemsForStage("seed").length > itemsForStage("pre_seed").length);
  assert.equal(new Set(DATA_ROOM_ITEMS.map((i) => i.id)).size, DATA_ROOM_ITEMS.length);
});

test("data room: summary counts ready items and drops 'not needed' ones", () => {
  const items = itemsForStage("pre_seed");
  const empty = summariseDataRoom("pre_seed", {});
  assert.equal(empty.readyCount, 0);
  assert.equal(empty.missing.length, items.length);
  assert.equal(empty.percentReady, 0);

  const r = summariseDataRoom("pre_seed", { [items[0].id]: "ready", [items[1].id]: "in_progress", [items[2].id]: "not_needed" });
  assert.equal(r.applicable.length, items.length - 1);
  assert.equal(r.readyCount, 1);
  assert.equal(r.inProgressCount, 1);
  assert.equal(r.missing.length, items.length - 2);
  assert.equal(r.percentReady, Math.round((1 / (items.length - 1)) * 100));
});

test("data room: required items come before 'if it applies' ones in what to gather", () => {
  const missing = summariseDataRoom("seed", {}).missing;
  const firstOptional = missing.findIndex((i) => i.optional);
  assert.ok(firstOptional > 0);
  assert.ok(missing.slice(firstOptional).every((i) => i.optional));
});

// ------------------------------------------------------------- workspace

test("workspace: round-trips and drops anything it doesn't trust", () => {
  const ws = withSection(withSection(emptyWorkspace(), "model", { cashToday: "500000" }), "stage", "seed");
  assert.deepEqual(parseWorkspace(JSON.stringify(ws)), ws);
  assert.equal(isWorkspaceEmpty(emptyWorkspace()), true);
  assert.equal(isWorkspaceEmpty(ws), false);

  const dirty = { version: 1, model: { ok: "1", bad: 5, long: "x".repeat(200) }, dataRoom: { deck: "ready", cap: "sure" }, stage: "series_z", extra: true };
  const story = withSection(emptyWorkspace(), "profile", { problem: "p".repeat(800) });
  assert.equal(parseWorkspace(JSON.stringify(story)).profile.problem.length, 800); // long text is fine in the profile
  assert.deepEqual(parseWorkspace(JSON.stringify(dirty)), { version: 1, model: { ok: "1" }, dilution: {}, dataRoom: { deck: "ready" }, stage: "pre_seed", profile: {}, brief: {} });
});

test("workspace: bad JSON or another version gives an empty workspace", () => {
  assert.deepEqual(parseWorkspace("{not json"), emptyWorkspace());
  assert.deepEqual(parseWorkspace(JSON.stringify({ version: 2, model: { a: "1" } })), emptyWorkspace());
  assert.deepEqual(parseWorkspace(null), emptyWorkspace());
  assert.deepEqual(parseWorkspace("[]"), emptyWorkspace());
});

// ------------------------------------------------------------- raise kit stages

test("raise kit: every raise tool appears in exactly one stage", () => {
  const inStages = RAISE_KIT_STAGES.flatMap((s) => s.tools);
  const raiseTools = IDEA_TOOLS.filter((t) => t.group === "Prepare the raise").map((t) => t.slug);
  assert.deepEqual([...inStages].sort(), [...raiseTools].sort());
  assert.equal(new Set(inStages).size, inStages.length);
});

test("raise kit: progress reflects saved work, and profile-only tools count as ready not done", () => {
  assert.deepEqual(Object.values(toolProgress(emptyWorkspace())).filter(Boolean), []);
  let ws = withSection(emptyWorkspace(), "model", { cashToday: "100", monthlyCosts: "10" });
  ws = withSection(ws, "profile", { companyName: "A", oneLiner: "B", problem: "C", solution: "D" });
  const p = toolProgress(ws);
  assert.equal(p["raise-model"], "saved");
  assert.equal(p["dilution"], null);
  assert.equal(p["pitch-deck"], "ready");
  assert.deepEqual(stageProgress(RAISE_KIT_STAGES[0], p), { done: 1, total: 2 });
  assert.deepEqual(stageProgress(RAISE_KIT_STAGES[1], p), { done: 0, total: 2 });
});
