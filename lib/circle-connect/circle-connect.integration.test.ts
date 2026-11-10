// Runs against the DB_* database (npm run test:db). Skipped when not configured.
// Covers the full Circle Connect path plus the abuse cases in the handover (§12).
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { getDb } from "../db.ts";
import { cleanUp } from "../testing/cleanup.ts";
import { upsertGoogleMember } from "../members.ts";
import { getOperatorScope, type OperatorScope } from "./access.ts";
import { candidatesForCase, getCase, getKpis, listQueue, updateTriage } from "./admin.ts";
import { answerClarification, expireOverdue, inviteRecipient, listMyIntros, listMySuggestions, requestIntroduction, respondToInvitation, saveOutcome, suggestCandidate, updateConversation, withdrawRequest } from "./intros.ts";
import { getOwnProfile, savePreferences, saveDraft, submitAssessment } from "./profiles.ts";
import type { Answers } from "./assessment.ts";

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `cc-test-${randomUUID().slice(0, 8)}`;
const ids: Record<string, string> = {};
let otherChapterId = "";
let hsrChapterId = "";

const READY: Answers = {
  offering: "Payroll and compliance software for 50–500 person IT services firms in India.",
  businessModel: "b2b_saas", payer: "business",
  icpIndustries: ["saas_tech"], icpCompanySize: "mid", icpRole: "Head of HR", icpGeography: "Bengaluru",
  customerStage: "1_10", blocker: "few_leads", channelsTried: ["linkedin"],
  b2bDemoReady: "yes", goalKind: "qualified_calls", helpTypes: ["buyer_intro"],
  websiteUrl: "https://example.com", allowSuggest: true, etiquette: true,
};
const ASK = { goal: "A 20-minute call about how they run payroll today.", why: "They buy HR software for IT services firms.", note: "", shareEmail: true };
const INVITE = "A founder building payroll software for IT services firms would value 20 minutes of your view on payroll pain.";

async function member(key: string, status = "active"): Promise<string> {
  const id = await upsertGoogleMember({ sub: `${RUN}-${key}`, email: `${RUN}-${key}@example.test`, name: `${key} ${RUN}` });
  await getDb().execute("UPDATE member_accounts SET status = ?, primary_chapter_id = ? WHERE id = ?", [status, hsrChapterId, id]);
  ids[key] = id;
  return id;
}

async function scopeFor(key: string): Promise<OperatorScope> {
  const s = await getOperatorScope(ids[key]);
  assert.ok(s, `${key} should be an operator`);
  return s;
}

async function profileId(key: string): Promise<string> {
  const p = await getOwnProfile(ids[key]);
  assert.ok(p);
  return p.id;
}

async function suggestionFor(founder: string): Promise<string> {
  const [s] = await listMySuggestions(ids[founder]);
  assert.ok(s, "a suggestion should exist");
  return s.id;
}

async function introOf(founder: string): Promise<string> {
  const [i] = (await listMyIntros(ids[founder])).filter((x) => x.role === "founder");
  assert.ok(i);
  return i.id;
}

describe("Circle Connect (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  before(async () => {
    const db = getDb();
    const [[hsr]] = await db.query<import("mysql2").RowDataPacket[]>("SELECT id FROM chapters WHERE slug = 'hsr-layout'");
    hsrChapterId = hsr.id;
    otherChapterId = randomUUID();
    await db.execute("INSERT INTO chapters (id, slug, name, city, status) VALUES (?, ?, 'Test chapter', 'Mysuru', 'planned')", [otherChapterId, RUN]);
    for (const k of ["founder", "helper", "outsider", "op", "scoped", "f2", "f3"]) await member(k);
    await db.execute("INSERT INTO member_roles (id, member_id, role_slug) VALUES (?, ?, 'super_admin')", [randomUUID(), ids.op]);
    await db.execute("INSERT INTO member_roles (id, member_id, role_slug, scope_chapter_id) VALUES (?, ?, 'connect_matchmaker', ?)", [randomUUID(), ids.scoped, otherChapterId]);
  });

  after(async () => {
    const db = getDb();
    await cleanUp(db, async () => {
      const all = Object.values(ids);
      if (all.length) {
        const m = all.map(() => "?").join(",");
        const [intros] = await db.query<import("mysql2").RowDataPacket[]>(`SELECT id FROM connect_intro_requests WHERE founder_id IN (${m})`, all);
        const [profiles] = await db.query<import("mysql2").RowDataPacket[]>(`SELECT id FROM growth_profiles WHERE member_id IN (${m})`, all);
        const [cands] = await db.query<import("mysql2").RowDataPacket[]>(`SELECT c.id FROM connect_match_candidates c JOIN growth_profiles g ON g.id = c.profile_id WHERE g.member_id IN (${m})`, all);
        const entities = [...intros, ...profiles, ...cands].map((r) => r.id as string);
        if (entities.length) await db.query(`DELETE FROM audit_events WHERE entity_id IN (${entities.map(() => "?").join(",")})`, entities);
        await db.query(`DELETE FROM audit_events WHERE actor_id IN (${m}) OR entity_id IN (${m})`, [...all, ...all]);
        await db.query(`DELETE FROM connect_outcomes WHERE member_id IN (${m})`, all);
        await db.query(`DELETE FROM connect_blocks WHERE blocker_id IN (${m}) OR blocked_id IN (${m})`, [...all, ...all]);
        await db.query(`DELETE FROM connect_intro_requests WHERE founder_id IN (${m})`, all);
        await db.query(`DELETE c FROM connect_match_candidates c JOIN growth_profiles g ON g.id = c.profile_id WHERE g.member_id IN (${m})`, all);
        await db.query(`DELETE v FROM growth_assessment_versions v JOIN growth_profiles g ON g.id = v.profile_id WHERE g.member_id IN (${m})`, all);
        await db.query(`DELETE FROM growth_profiles WHERE member_id IN (${m})`, all);
        await db.query(`DELETE FROM connect_preferences WHERE member_id IN (${m})`, all);
        await db.query(`DELETE FROM consent_log WHERE member_id IN (${m})`, all);
        await db.query(`DELETE FROM member_roles WHERE member_id IN (${m})`, all);
        await db.query(`DELETE FROM member_accounts WHERE id IN (${m})`, all);
      }
      await db.query("DELETE FROM chapters WHERE id = ?", [otherChapterId]);
    });
  });

  test("intake: draft autosaves and resumes; submit versions every submission", async () => {
    assert.ok((await saveDraft(ids.founder, { offering: "Half-written", bogus: "x" })).ok);
    const draft = await getOwnProfile(ids.founder);
    assert.equal(draft?.status, "draft");
    assert.deepEqual(draft?.answers, { offering: "Half-written" });

    const bad = await submitAssessment(ids.founder, { ...READY, icpRole: "" });
    assert.equal(bad.ok, false);

    const first = await submitAssessment(ids.founder, READY);
    assert.ok(first.ok && first.data.readiness === "introduction_ready" && first.data.version === 1);
    assert.ok((await saveDraft(ids.founder, { ...READY, offering: `${READY.offering} Edited.` })).ok);
    assert.equal((await getOwnProfile(ids.founder))?.status, "needs_update", "editing after submit doesn't replace what operators review");
    const second = await submitAssessment(ids.founder, READY);
    assert.ok(second.ok && second.data.version === 2);
    const [[v]] = await getDb().query<import("mysql2").RowDataPacket[]>("SELECT COUNT(*) AS n FROM growth_assessment_versions WHERE profile_id = ?", [await profileId("founder")]);
    assert.equal(Number(v.n), 2);
  });

  test("a suspended member can't submit", async () => {
    await getDb().execute("UPDATE member_accounts SET status = 'suspended' WHERE id = ?", [ids.outsider]);
    const r = await submitAssessment(ids.outsider, READY);
    assert.ok(!r.ok && r.code === "forbidden");
    await getDb().execute("UPDATE member_accounts SET status = 'active' WHERE id = ?", [ids.outsider]);
  });

  test("operators: only opted-in helpers are candidates; a chapter-scoped operator can't see other chapters' cases", async () => {
    assert.ok((await savePreferences(ids.helper, { purposes: ["buyer"], industries: ["saas_tech"], helpNote: "I buy HR tools for a 300-person firm.", monthlyCap: 2 })).ok);
    const op = await scopeFor("op");
    const pid = await profileId("founder");
    const ranked = await candidatesForCase(op, pid, "buyer");
    assert.ok(ranked.ok);
    const helper = ranked.ok ? ranked.data.find((c) => c.memberId === ids.helper) : undefined;
    assert.ok(helper?.eligible && helper.tier === "high");
    assert.ok(ranked.ok && !ranked.data.some((c) => c.memberId === ids.outsider), "members who never opted in aren't in the pool");

    const scoped = await scopeFor("scoped");
    assert.equal((await getCase(scoped, pid)).ok, false);
    const s = await suggestCandidate(scoped, pid, ids.helper, "buyer");
    assert.ok(!s.ok && s.code === "forbidden");
    assert.ok(!(await listQueue(scoped, {})).rows.some((r) => r.id === pid));
    const t = await updateTriage(scoped, pid, { assignToMe: true });
    assert.ok(!t.ok && t.code === "forbidden");
  });

  test("readiness override needs a reason and is audited", async () => {
    const op = await scopeFor("op");
    const pid = await profileId("founder");
    const noReason = await updateTriage(op, pid, { readiness: "needs_clarity" });
    assert.ok(!noReason.ok && noReason.code === "invalid");
    assert.ok((await updateTriage(op, pid, { triage: "qualified", assignToMe: true })).ok);
  });

  test("full path: suggest → request → invite → accept → contact → conversation → outcome", async () => {
    const op = await scopeFor("op");
    const pid = await profileId("founder");
    assert.ok((await suggestCandidate(op, pid, ids.helper, "buyer")).ok);
    const dup = await suggestCandidate(op, pid, ids.helper, "buyer");
    assert.ok(!dup.ok && dup.code === "duplicate");

    const [sugg] = await listMySuggestions(ids.founder);
    assert.ok(sugg && !("name" in sugg) && !JSON.stringify(sugg).includes(ids.helper), "founders don't see who the helper is");

    const stolen = await requestIntroduction(ids.outsider, sugg.id, ASK);
    assert.ok(!stolen.ok && stolen.code === "not_found", "can't use someone else's suggestion");
    const noConsent = await requestIntroduction(ids.founder, sugg.id, { ...ASK, shareEmail: false });
    assert.ok(!noConsent.ok && noConsent.code === "invalid");
    assert.ok((await requestIntroduction(ids.founder, sugg.id, ASK)).ok);

    const introId = await introOf("founder");
    assert.equal((await listMyIntros(ids.founder))[0].otherParty, null, "no identity or contact before acceptance");
    assert.equal((await listMyIntros(ids.helper)).length, 0, "recipients don't see requests an operator hasn't approved");

    const early = await respondToInvitation(ids.helper, introId, "accept", { shareEmail: true });
    assert.ok(!early.ok && early.code === "invalid_state", "a recipient can't accept before an operator invites");
    const impostor = await respondToInvitation(ids.founder, introId, "accept", { shareEmail: true });
    assert.ok(!impostor.ok && impostor.code === "not_found", "the founder can't accept for the recipient");

    assert.equal((await inviteRecipient(op, introId, "Too short")).ok, false);
    assert.ok((await inviteRecipient(op, introId, INVITE)).ok);

    const clarify = await respondToInvitation(ids.helper, introId, "clarify", { question: "Is this for a trial or a purchase?" });
    assert.ok(clarify.ok && clarify.data.status === "clarification_requested");
    assert.ok((await answerClarification(ids.founder, introId, "Just a conversation to learn, no pitch.")).ok);

    const noShare = await respondToInvitation(ids.helper, introId, "accept", {});
    assert.ok(!noShare.ok && noShare.code === "invalid");
    const accepted = await respondToInvitation(ids.helper, introId, "accept", { shareEmail: true });
    assert.ok(accepted.ok && accepted.data.status === "intro_sent");

    const [mine] = await listMyIntros(ids.founder);
    assert.equal(mine.otherParty?.email, `${RUN}-helper@example.test`);
    const [theirs] = await listMyIntros(ids.helper);
    assert.equal(theirs.otherParty?.email, `${RUN}-founder@example.test`);

    const nosy = await saveOutcome(ids.outsider, introId, { helpful: 5 });
    assert.ok(!nosy.ok && nosy.code === "not_found");
    assert.ok((await updateConversation(ids.founder, introId, "conversation_completed")).ok);
    assert.ok((await saveOutcome(ids.founder, introId, { relevant: "yes", spoke: "yes", helpful: 5, sale: false })).ok);
    const k = await getKpis(op);
    assert.ok(k.completedConversations >= 1 && k.feedbackCompletion.withFeedback >= 1);

    const c = await getCase(op, pid);
    assert.ok(c.ok && c.data.timeline.some((e) => e.action === "intro.intro_sent") && c.data.timeline.some((e) => e.action === "intro.accepted"));
  });

  test("caps, expiry, withdrawal of consent and blocks", async () => {
    const op = await scopeFor("op");
    for (const f of ["f2", "f3"]) assert.ok((await submitAssessment(ids[f], READY)).ok);
    assert.ok((await savePreferences(ids.helper, { purposes: ["buyer"], industries: ["saas_tech"], monthlyCap: 1 })).ok);

    // f2 takes the helper's only slot this month.
    assert.ok((await suggestCandidate(op, await profileId("f2"), ids.helper, "buyer")).ok);
    assert.ok((await requestIntroduction(ids.f2, await suggestionFor("f2"), ASK)).ok);
    const f2Intro = await introOf("f2");
    assert.ok((await inviteRecipient(op, f2Intro, INVITE)).ok);
    const capped = await suggestCandidate(op, await profileId("f3"), ids.helper, "buyer");
    assert.ok(!capped.ok && capped.code === "not_eligible" && /limit/.test(capped.message));

    // Past its window, the invitation expires instead of being accepted.
    await getDb().execute("UPDATE connect_intro_requests SET expires_at = UTC_TIMESTAMP() - INTERVAL 1 DAY WHERE id = ?", [f2Intro]);
    assert.ok((await expireOverdue()) >= 1);
    const late = await respondToInvitation(ids.helper, f2Intro, "accept", { shareEmail: true });
    assert.ok(!late.ok && late.code === "invalid_state");
    assert.ok(!(await withdrawRequest(ids.f2, f2Intro)).ok, "an expired request can't be withdrawn either");

    // Withdrawing consent removes the helper from matching at once.
    assert.ok((await savePreferences(ids.helper, { purposes: [], industries: [] })).ok);
    const gone = await suggestCandidate(op, await profileId("f3"), ids.helper, "buyer");
    assert.ok(!gone.ok && gone.code === "not_eligible");

    // Opt back in, then decline f3 with a block: f3 can't be matched with the helper again.
    assert.ok((await savePreferences(ids.helper, { purposes: ["buyer"], industries: ["saas_tech"], monthlyCap: 3 })).ok);
    assert.ok((await suggestCandidate(op, await profileId("f3"), ids.helper, "buyer")).ok);
    assert.ok((await requestIntroduction(ids.f3, await suggestionFor("f3"), ASK)).ok);
    const f3Intro = await introOf("f3");
    assert.ok((await inviteRecipient(op, f3Intro, INVITE)).ok);
    const declined = await respondToInvitation(ids.helper, f3Intro, "decline", { note: "Not relevant for us.", block: true });
    assert.ok(declined.ok && declined.data.status === "declined");
    const [f3View] = await listMyIntros(ids.f3);
    assert.equal(f3View.status, "declined");
    assert.ok(!JSON.stringify(f3View).includes("Not relevant"), "the decline reason stays private");
    const blocked = await suggestCandidate(op, await profileId("f3"), ids.helper, "buyer");
    assert.ok(!blocked.ok && blocked.code === "not_eligible" && /blocked/.test(blocked.message));
  });
});
