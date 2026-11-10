import { test } from "node:test";
import assert from "node:assert/strict";
import { buildBrief, type Answers } from "./assessment.ts";
import { rankCandidates, type CandidateFacts } from "./matching.ts";
import { MAX_AI_CANDIDATES, MatchNotesSchema, buildMatchPrompt, isMemberAiEnabled, mapNotes, pickForNotes, scrub } from "./ai-notes.ts";

const ANSWERS: Answers = {
  offering: "Payroll software for IT firms. Call me on +91 98765 43210 or mail priya@acme.in, see https://acme.in",
  businessModel: "b2b_saas", icpIndustries: ["saas_tech"], customerStage: "11_50", blocker: "few_leads",
  goalKind: "qualified_calls", goalTarget: 5, helpTypes: ["mentor"],
};

function cand(id: string, over: Partial<CandidateFacts> = {}): CandidateFacts {
  return {
    memberId: id, name: `Name ${id}`, accountStatus: "active", chapterId: "blr", purposes: ["mentor"], industries: ["saas_tech"],
    helpNote: `I ran sales at a SaaS firm (${id}@example.com)`, paused: false, monthlyCap: 3, pendingLast30Days: 0,
    blockedEitherWay: false, openIntroWithFounder: false, lastActiveDaysAgo: 2, ...over,
  };
}

const founder = { memberId: "f1", chapterId: "blr", answers: ANSWERS };

test("member data stays off unless the switch is exactly true", () => {
  assert.equal(isMemberAiEnabled({}), false);
  assert.equal(isMemberAiEnabled({ AI_MEMBER_DATA_ENABLED: "1" }), false);
  assert.equal(isMemberAiEnabled({ AI_MEMBER_DATA_ENABLED: "true" }), true);
});

test("scrub removes emails, links, long numbers and tag brackets but keeps short numbers", () => {
  const out = scrub("Mail a.b@x.co, call +91 98765 43210, see www.x.com <b>2024-25</b> ₹2,999");
  assert.ok(!out.includes("@") && !out.includes("98765") && !out.includes("www.") && !/[<>]/.test(out));
  assert.ok(out.includes("2024-25") && out.includes("2,999"));
});

test("only eligible, suitable candidates are picked, at most five, labelled C1..Cn", () => {
  const facts = [
    ...Array.from({ length: 7 }, (_, i) => cand(`m${i}`)),
    cand("paused", { paused: true }),
    cand("f1"), // the founder themself
  ];
  const picked = pickForNotes(rankCandidates(founder, facts, "mentor"), facts);
  assert.equal(picked.length, MAX_AI_CANDIDATES);
  assert.deepEqual(picked.map((p) => p.ref), ["C1", "C2", "C3", "C4", "C5"]);
  assert.ok(!picked.some((p) => p.memberId === "paused" || p.memberId === "f1"));
  assert.equal(picked[0].industries[0], "Software and tech");
});

test("the prompt carries no names, member IDs or contact details", () => {
  const facts = [cand("m1"), cand("m2")];
  const picked = pickForNotes(rankCandidates(founder, facts, "mentor"), facts);
  const prompt = buildMatchPrompt(buildBrief(ANSWERS), "mentor", picked);
  for (const leak of ["Name m1", "m1@example.com", '"m1"', "priya@acme.in", "98765", "acme.in", "blr", "Same chapter"]) {
    assert.ok(!prompt.includes(leak), `prompt leaks ${leak}`);
  }
  assert.ok(prompt.includes('<candidate ref="C1">') && prompt.includes("<brief>"));
});

test("notes map back by ref; unknown and repeated refs are dropped", () => {
  const picked = [{ ref: "C1", memberId: "a", name: "A", industries: [], helpNote: "", reasons: [] }, { ref: "C2", memberId: "b", name: "Bea Rao", industries: [], helpNote: "", reasons: [] }];
  const output = MatchNotesSchema.parse({
    notes: [
      { ref: "c2", fit: "strong", why: " w ", askFirst: "q", watchOut: "r" },
      { ref: "C9", fit: "weak", why: "x", askFirst: "x", watchOut: "x" },
      { ref: "C2", fit: "weak", why: "dup", askFirst: "x", watchOut: "x" },
    ],
  });
  assert.deepEqual(mapNotes(picked, output), [{ memberId: "b", name: "Bea Rao", fit: "strong", why: "w", askFirst: "q", watchOut: "r" }]);
});

test("scrub removes bare-domain links, spelled-out emails and members' names", () => {
  const out = scrub("Find me at linkedin.com/in/priya-sharma or wa.me/919876543210, priya at gmail dot com. Priya Sharma ran sales.", 600, ["Priya Sharma"]);
  assert.ok(!/linkedin|wa\.me|gmail|priya|sharma/i.test(out), out);
  assert.ok(out.includes("ran sales"));
});

test("founder and candidate names typed into free text are redacted from the prompt", () => {
  const answers: Answers = { ...ANSWERS, offering: "Kiran Rao builds payroll software for IT firms" };
  const facts = [cand("m1", { name: "Divya Iyer", helpNote: "Divya here, happy to help with HR sales" })];
  const picked = pickForNotes(rankCandidates(founder, facts, "mentor"), facts);
  const prompt = buildMatchPrompt(buildBrief(answers), "mentor", picked, "Kiran Rao");
  assert.ok(!/kiran|divya|iyer|\brao\b/i.test(prompt), prompt);
});
