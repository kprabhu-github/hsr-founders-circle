import { test } from "node:test";
import assert from "node:assert/strict";
import { assessReadiness, buildBrief, cleanAnswers, safeUrl, validateForSubmit, visibleSteps, type Answers } from "./assessment.ts";
import { allowedNext, canTransition, INTRO_STATUSES, TERMINAL } from "./states.ts";
import { assessCandidate, exclusionReason, purposesFor, rankCandidates, type CandidateFacts, type FounderFacts } from "./matching.ts";

const READY: Answers = {
  offering: "Payroll and compliance software for 50–500 person IT services firms in India.",
  businessModel: "b2b_saas", payer: "business",
  icpIndustries: ["saas_tech"], icpCompanySize: "mid", icpRole: "Head of HR", icpGeography: "Bengaluru",
  customerStage: "1_10", blocker: "few_leads", channelsTried: ["linkedin", "referrals"],
  b2bDemoReady: "yes", goalKind: "qualified_calls", goalTarget: 5, helpTypes: ["buyer_intro", "mentor"],
  websiteUrl: "https://example.com", allowSuggest: true, etiquette: true,
};

// ------------------------------------------------------------- assessment

test("assessment: branching shows only the business model's extra step", () => {
  const ids = (a: Answers) => visibleSteps(a).map((s) => s.id);
  assert.ok(ids({ businessModel: "b2b_saas" }).includes("b2b"));
  assert.ok(!ids({ businessModel: "b2b_saas" }).includes("d2c"));
  assert.ok(ids({ businessModel: "agency" }).includes("services"));
  assert.ok(!ids({ businessModel: "other" }).some((id) => ["b2b", "d2c", "services", "marketplace", "manufacturing"].includes(id)));
});

test("assessment: cleaning drops unknown keys, bad options and wrong types", () => {
  const a = cleanAnswers({ offering: "  hello\u0007  world ", businessModel: "crypto", icpIndustries: ["fintech", "bogus", "fintech"], goalTarget: "7", etiquette: "yes", revenue: 1e9, __proto__: { x: 1 } });
  assert.deepEqual(a, { offering: "hello world", icpIndustries: ["fintech"], goalTarget: 7 });
  assert.deepEqual(cleanAnswers(null), {});
  assert.deepEqual(cleanAnswers(["x"]), {});
});

test("assessment: submit validation reports the first incomplete step and drops hidden branch answers", () => {
  const missing = validateForSubmit({ ...READY, icpRole: "" });
  assert.equal(missing.ok, false);
  assert.equal(!missing.ok && missing.stepId, "icp");
  const noEtiquette = validateForSubmit({ ...READY, etiquette: false });
  assert.equal(!noEtiquette.ok && noEtiquette.stepId, "consent");
  const ok = validateForSubmit({ ...READY, d2cCategory: "Snacks" }); // a D2C answer left over from switching model
  assert.ok(ok.ok && !("d2cCategory" in ok.answers));
});

test("assessment: links must be public https addresses and are never fetched", () => {
  assert.equal(safeUrl("example.com/demo"), "https://example.com/demo");
  for (const bad of ["http://example.com", "javascript:alert(1)", "https://localhost:3000", "https://10.0.0.1", "https://user:pw@example.com", "https://intranet.local", "nonsense"]) {
    assert.equal(safeUrl(bad), null, bad);
  }
  const r = validateForSubmit({ ...READY, websiteUrl: "http://example.com" });
  assert.equal(!r.ok && r.stepId, "share");
});

test("readiness: a complete B2B case with customers is introduction-ready", () => {
  const r = assessReadiness(READY);
  assert.equal(r.readiness, "introduction_ready");
  assert.ok(r.checks.every((c) => c.met));
});

test("readiness: vague ICP needs clarity; no customers yet means guidance first (persona A)", () => {
  assert.equal(assessReadiness({ ...READY, icpRole: "SMEs" }).readiness, "needs_clarity");
  assert.equal(assessReadiness({ ...READY, icpIndustries: ["saas_tech", "fintech", "retail", "fmcg"] }).readiness, "needs_clarity");
  assert.equal(assessReadiness({ ...READY, customerStage: "none" }).readiness, "ready_for_guidance");
  assert.equal(assessReadiness({ ...READY, helpTypes: ["mentor"] }).readiness, "ready_for_guidance");
  assert.equal(assessReadiness({ ...READY, allowSuggest: false }).readiness, "ready_for_guidance");
});

test("brief: summarises the case in plain words", () => {
  const b = buildBrief(READY);
  assert.equal(b.customer, "Head of HR in Software and tech (51–500) · Bengaluru");
  assert.equal(b.goal, "5 qualified sales calls");
  assert.deepEqual(b.support, ["Introduction to a potential buyer", "A go-to-market mentor"]);
});

// ------------------------------------------------------------- states

test("states: only the right actor can make each move", () => {
  assert.ok(canTransition("awaiting_recipient", "accepted", "recipient"));
  assert.ok(!canTransition("awaiting_recipient", "accepted", "founder"), "a founder can't accept on someone's behalf");
  assert.ok(!canTransition("awaiting_recipient", "accepted", "operator"), "operators can't accept for the recipient either");
  assert.ok(!canTransition("submitted", "accepted", "recipient"), "nothing is accepted before an operator invites");
  assert.ok(!canTransition("submitted", "intro_sent", "operator"), "no skipping consent");
  assert.ok(canTransition("awaiting_recipient", "expired", "system"));
  assert.ok(!canTransition("expired", "accepted", "recipient"), "expired is never silently accepted");
  assert.ok(canTransition("under_review", "withdrawn", "founder"));
  assert.ok(!canTransition("intro_sent", "withdrawn", "founder"));
});

test("states: terminal states have no way out", () => {
  for (const s of TERMINAL) for (const by of ["founder", "recipient", "operator", "system"] as const) assert.deepEqual(allowedNext(s, by), [], `${s}/${by}`);
  assert.equal(INTRO_STATUSES.length, 13);
});

// ------------------------------------------------------------- matching

const FOUNDER: FounderFacts = { memberId: "f", chapterId: "blr", answers: READY };
const helper = (over: Partial<CandidateFacts> = {}): CandidateFacts => ({
  memberId: "h", name: "Helper", accountStatus: "active", chapterId: "blr", purposes: ["buyer"], industries: ["saas_tech"], helpNote: "",
  paused: false, monthlyCap: 2, pendingLast30Days: 0, blockedEitherWay: false, openIntroWithFounder: false, lastActiveDaysAgo: 3, ...over,
});

test("matching: hard filters exclude before any scoring", () => {
  assert.match(exclusionReason(FOUNDER, helper({ purposes: ["mentor"] }), "buyer")!, /opted in/);
  assert.match(exclusionReason(FOUNDER, helper({ paused: true }), "buyer")!, /paused/);
  assert.match(exclusionReason(FOUNDER, helper({ accountStatus: "suspended" }), "buyer")!, /active/);
  assert.match(exclusionReason(FOUNDER, helper({ blockedEitherWay: true }), "buyer")!, /blocked/);
  assert.match(exclusionReason(FOUNDER, helper({ pendingLast30Days: 2 }), "buyer")!, /limit/);
  assert.match(exclusionReason(FOUNDER, helper({ openIntroWithFounder: true }), "buyer")!, /open introduction/);
  assert.match(exclusionReason(FOUNDER, helper({ memberId: "f" }), "buyer")!, /founder/);
});

test("matching: tiers come with human-readable reasons, and no industry overlap is never 'high'", () => {
  const strong = assessCandidate(FOUNDER, helper(), "buyer");
  assert.ok(strong.eligible && strong.tier === "high" && strong.reasons.some((r) => r.includes("Software and tech")));
  const unrelated = assessCandidate(FOUNDER, helper({ industries: ["agriculture"] }), "buyer");
  assert.ok(unrelated.eligible && unrelated.tier === "not_suitable");
  const ranked = rankCandidates(FOUNDER, [helper({ memberId: "x", name: "Paused", paused: true }), helper({ memberId: "y", name: "Far", industries: ["media"] }), helper({ memberId: "z", name: "Near" })], "buyer");
  assert.deepEqual(ranked.map((r) => r.name), ["Near", "Far", "Paused"]);
  assert.deepEqual(purposesFor(READY), ["buyer", "mentor"]);
});
