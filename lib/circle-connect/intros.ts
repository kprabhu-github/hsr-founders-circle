import "server-only";
import { randomUUID } from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { cleanAnswers, INDUSTRIES } from "./assessment.ts";
import { audit, fail, isDuplicateKey, logConsent, ok, parseJson, rows, withTx, type Fail, type Result } from "./db.ts";
import { assessCandidate, exclusionReason, type CandidateFacts } from "./matching.ts";
import { canOperateOn, type OperatorScope } from "./access.ts";
import { canTransition, CONTACT_VISIBLE, FOUNDER_OPEN, LIMITS, PURPOSES, RECIPIENT_PENDING, type Actor, type IntroStatus, type Purpose } from "./states.ts";

// The consent-first introduction workflow. Rules enforced here, on the server:
//  - the actor and their role come from the session, never the client;
//  - every status change is checked against states.ts and written to audit_events;
//  - eligibility (opt-in, pause, block, cap, account status) is re-checked at request AND invite time;
//  - contact details are returned only after the recipient accepted and agreed to share them.

const inList = (list: readonly string[]) => list.map((s) => `'${s}'`).join(","); // constant enum values only

const isFail = (x: unknown): x is Fail => typeof x === "object" && x !== null && (x as Fail).ok === false && typeof (x as Fail).code === "string";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");

interface IntroRow extends RowDataPacket {
  id: string; founder_id: string; recipient_id: string; candidate_id: string | null; chapter_id: string | null; purpose: Purpose;
  status: IntroStatus; expires_at: Date | null; contact_shared_at: Date | null;
}

async function lockIntro(conn: PoolConnection, id: string): Promise<IntroRow | null> {
  const [r] = await rows<IntroRow>(conn, "SELECT * FROM connect_intro_requests WHERE id = ? FOR UPDATE", [id]);
  return r ?? null;
}

/** The single path for status changes. */
async function move(conn: PoolConnection, intro: IntroRow, to: IntroStatus, actor: Actor, actorId: string | null, sets: Record<string, string | number | null> = {}, detail: Record<string, unknown> = {}): Promise<Result<{ status: IntroStatus }>> {
  if (!canTransition(intro.status, to, actor)) return fail("invalid_state", `This request can't move from "${intro.status}" to "${to}".`);
  const cols = Object.keys(sets);
  const [res] = await conn.execute<import("mysql2").ResultSetHeader>(
    `UPDATE connect_intro_requests SET status = ?${cols.map((c) => `, ${c} = ?`).join("")} WHERE id = ? AND status = ?`,
    [to, ...cols.map((c) => sets[c]), intro.id, intro.status],
  );
  if (res.affectedRows !== 1) return fail("invalid_state", "This request changed in the meantime. Refresh and try again.");
  await audit(conn, actorId, `intro.${to}`, "intro", intro.id, { from: intro.status, by: actor, ...detail });
  intro.status = to;
  return ok({ status: to });
}

// ------------------------------------------------------------- eligibility facts

const PURPOSE_COL: Record<Purpose, string> = { buyer: "as_buyer", connector: "as_connector", mentor: "as_mentor", partner: "as_partner" };

/** Everyone who has opted in to at least one purpose, with the facts the hard filters need. */
export async function loadCandidateFacts(conn: PoolConnection | null, founderId: string, onlyMemberId?: string): Promise<CandidateFacts[]> {
  const list = await rows<RowDataPacket>(
    conn,
    `SELECT m.id, m.full_name, m.status, m.primary_chapter_id, m.last_sign_in_at, p.*,
       (SELECT COUNT(*) FROM connect_intro_requests r WHERE r.recipient_id = m.id AND r.status IN (${inList(RECIPIENT_PENDING)})
          AND r.invited_at >= UTC_TIMESTAMP() - INTERVAL 30 DAY) AS pending_30,
       EXISTS (SELECT 1 FROM connect_blocks b WHERE (b.blocker_id = m.id AND b.blocked_id = ?) OR (b.blocker_id = ? AND b.blocked_id = m.id)) AS blocked,
       EXISTS (SELECT 1 FROM connect_intro_requests r2 WHERE r2.open_pair_key = CONCAT(?, ':', m.id)) AS open_intro
     FROM connect_preferences p JOIN member_accounts m ON m.id = p.member_id
     WHERE (p.as_buyer = 1 OR p.as_connector = 1 OR p.as_mentor = 1 OR p.as_partner = 1) ${onlyMemberId ? "AND m.id = ?" : ""}
     ORDER BY m.full_name LIMIT 500`,
    onlyMemberId ? [founderId, founderId, founderId, onlyMemberId] : [founderId, founderId, founderId],
  );
  return list.map((r) => ({
    memberId: r.id, name: r.full_name || "Member", accountStatus: r.status, chapterId: r.primary_chapter_id,
    purposes: PURPOSES.filter((p) => r[PURPOSE_COL[p]] === 1),
    industries: String(r.industries || "").split(",").filter(Boolean), helpNote: r.help_note,
    paused: r.paused_at !== null, monthlyCap: r.monthly_cap, pendingLast30Days: Number(r.pending_30),
    blockedEitherWay: Number(r.blocked) === 1, openIntroWithFounder: Number(r.open_intro) === 1,
    lastActiveDaysAgo: r.last_sign_in_at ? Math.floor((Date.now() - new Date(r.last_sign_in_at).getTime()) / 86_400_000) : null,
  }));
}

async function recheckEligibility(conn: PoolConnection, founderId: string, recipientId: string, purpose: Purpose, ignoreIntroId?: string): Promise<string | null> {
  const [facts] = await loadCandidateFacts(conn, founderId, recipientId);
  if (!facts) return "They're no longer taking introduction requests.";
  // The request being invited already holds the pair's open slot; don't count it against itself.
  const adjusted = ignoreIntroId ? { ...facts, openIntroWithFounder: false } : facts;
  const [founder] = await rows<RowDataPacket>(conn, "SELECT primary_chapter_id FROM member_accounts WHERE id = ?", [founderId]);
  return exclusionReason({ memberId: founderId, chapterId: founder?.primary_chapter_id ?? null, answers: {} }, adjusted, purpose);
}

// ------------------------------------------------------------- operators: suggest, invite, close

async function loadProfileForOperator(conn: PoolConnection, scope: OperatorScope, profileId: string) {
  const [p] = await rows<RowDataPacket>(conn, "SELECT id, member_id, chapter_id, status, readiness, answers FROM growth_profiles WHERE id = ? FOR UPDATE", [profileId]);
  if (!p || p.status === "draft") return null;
  if (!canOperateOn(scope, p.chapter_id)) return "forbidden" as const;
  return p;
}

export async function suggestCandidate(scope: OperatorScope, profileId: string, candidateId: string, purpose: Purpose): Promise<Result<{ id: string }>> {
  if (!PURPOSES.includes(purpose)) return fail("invalid", "Unknown purpose.");
  return withTx(async (conn) => {
    const p = await loadProfileForOperator(conn, scope, profileId);
    if (p === "forbidden") return fail("forbidden", "This case is outside your chapters.");
    if (!p) return fail("not_found", "Case not found.");
    const [facts] = await loadCandidateFacts(conn, p.member_id, candidateId);
    if (!facts) return fail("not_eligible", "They haven't opted in to receive introductions.");
    // Recomputed on the server: the client's view of eligibility or tier is never trusted.
    const a = assessCandidate({ memberId: p.member_id, chapterId: p.chapter_id, answers: cleanAnswers(parseJson(p.answers, {})) }, facts, purpose);
    if (!a.eligible) return fail("not_eligible", a.excludedBecause);
    if (a.tier === "not_suitable") return fail("not_eligible", "Not a suitable match on the current signals.");
    const id = randomUUID();
    try {
      await conn.execute(
        "INSERT INTO connect_match_candidates (id, profile_id, candidate_id, purpose, tier, reasons, suggested_by) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [id, profileId, candidateId, purpose, a.tier, JSON.stringify(a.reasons), scope.memberId],
      );
    } catch (error) {
      if (isDuplicateKey(error)) return fail("duplicate", "Already suggested for this purpose.");
      throw error;
    }
    await audit(conn, scope.memberId, "candidate.suggested", "candidate", id, { profileId, purpose, tier: a.tier });
    return ok({ id });
  });
}

async function lockIntroForOperator(conn: PoolConnection, scope: OperatorScope, introId: string): Promise<IntroRow | Fail> {
  const intro = await lockIntro(conn, introId);
  if (!intro) return fail("not_found", "Request not found.");
  if (!canOperateOn(scope, intro.chapter_id)) return fail("forbidden", "This request is outside your chapters.");
  return intro;
}

export async function startReview(scope: OperatorScope, introId: string): Promise<Result<{ status: IntroStatus }>> {
  return withTx(async (conn) => {
    const intro = await lockIntroForOperator(conn, scope, introId);
    if (isFail(intro)) return intro;
    return move(conn, intro, "under_review", "operator", scope.memberId, { owner_id: scope.memberId });
  });
}

export async function inviteRecipient(scope: OperatorScope, introId: string, invitationText: string): Promise<Result<{ status: IntroStatus }>> {
  const text = clean(invitationText, 1200);
  if (text.length < 30) return fail("invalid", "Write the invitation the recipient will read (at least 30 characters).");
  return withTx(async (conn) => {
    const intro = await lockIntroForOperator(conn, scope, introId);
    if (isFail(intro)) return intro;
    const reason = await recheckEligibility(conn, intro.founder_id, intro.recipient_id, intro.purpose, intro.id);
    if (reason) return fail("not_eligible", reason);
    return move(conn, intro, "awaiting_recipient", "operator", scope.memberId, {
      invitation_text: text, owner_id: scope.memberId,
      invited_at: new Date().toISOString().slice(0, 19).replace("T", " "),
      expires_at: new Date(Date.now() + LIMITS.invitationDays * 86_400_000).toISOString().slice(0, 19).replace("T", " "),
    });
  });
}

export async function closeAsOperator(scope: OperatorScope, introId: string, reason: string): Promise<Result<{ status: IntroStatus }>> {
  const why = clean(reason, 300);
  if (why.length < 5) return fail("invalid", "Give a reason for closing.");
  return withTx(async (conn) => {
    const intro = await lockIntroForOperator(conn, scope, introId);
    if (isFail(intro)) return intro;
    return move(conn, intro, "closed", "operator", scope.memberId, { closed_reason: why }, { reason: why });
  });
}

// ------------------------------------------------------------- founders

export async function requestIntroduction(founderId: string, candidateRowId: string, raw: Record<string, unknown>): Promise<Result<{ id: string }>> {
  const goal = clean(raw.goal, 300);
  const why = clean(raw.why, 500);
  const note = clean(raw.note, 500);
  if (goal.length < 10 || why.length < 10) return fail("invalid", "Say what you'd like from the conversation and why this person.");
  if (raw.shareEmail !== true) return fail("invalid", "You need to agree to share your email if they accept.");

  return withTx(async (conn) => {
    const [c] = await rows<RowDataPacket>(
      conn,
      `SELECT c.id, c.candidate_id, c.purpose, c.status, p.member_id, p.chapter_id, p.readiness, p.status AS profile_status
         FROM connect_match_candidates c JOIN growth_profiles p ON p.id = c.profile_id WHERE c.id = ? FOR UPDATE`,
      [candidateRowId],
    );
    // A founder can only use suggestions made for their own case.
    if (!c || c.member_id !== founderId) return fail("not_found", "Suggestion not found.");
    if (c.status !== "suggested") return fail("invalid_state", "You've already used this suggestion.");
    if (c.readiness !== "introduction_ready") return fail("not_eligible", "Your profile isn't ready for introductions yet. See your next steps.");
    const [open] = await rows<RowDataPacket>(conn, `SELECT COUNT(*) AS n FROM connect_intro_requests WHERE founder_id = ? AND status IN (${inList(FOUNDER_OPEN)})`, [founderId]);
    if (Number(open.n) >= LIMITS.founderOpenRequests) return fail("limit", `You can have up to ${LIMITS.founderOpenRequests} open requests at a time.`);
    const reason = await recheckEligibility(conn, founderId, c.candidate_id, c.purpose);
    if (reason) return fail("not_eligible", reason);

    const id = randomUUID();
    try {
      await conn.execute(
        `INSERT INTO connect_intro_requests (id, founder_id, recipient_id, candidate_id, chapter_id, purpose, goal, why_this_person, note, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted')`,
        [id, founderId, c.candidate_id, c.id, c.chapter_id, c.purpose, goal, why, note],
      );
    } catch (error) {
      if (isDuplicateKey(error)) return fail("duplicate", "You already have an open request with this person.");
      throw error;
    }
    await conn.execute("UPDATE connect_match_candidates SET status = 'requested' WHERE id = ?", [c.id]);
    await logConsent(conn, founderId, "connect_share_email", true, id);
    await audit(conn, founderId, "intro.submitted", "intro", id, { purpose: c.purpose });
    return ok({ id });
  });
}

async function lockAsParty(conn: PoolConnection, memberId: string, introId: string, as: "founder" | "recipient" | "either"): Promise<IntroRow | Fail> {
  const intro = await lockIntro(conn, introId);
  const isFounder = intro?.founder_id === memberId;
  const isRecipient = intro?.recipient_id === memberId;
  // Not found and not yours look the same, so ids can't be probed.
  if (!intro || (as === "founder" && !isFounder) || (as === "recipient" && !isRecipient) || (as === "either" && !isFounder && !isRecipient)) {
    return fail("not_found", "Request not found.");
  }
  return intro;
}

export async function withdrawRequest(founderId: string, introId: string): Promise<Result<{ status: IntroStatus }>> {
  return withTx(async (conn) => {
    const intro = await lockAsParty(conn, founderId, introId, "founder");
    if (isFail(intro)) return intro;
    return move(conn, intro, "withdrawn", "founder", founderId);
  });
}

export async function answerClarification(founderId: string, introId: string, answer: string): Promise<Result<{ status: IntroStatus }>> {
  const text = clean(answer, 500);
  if (text.length < 5) return fail("invalid", "Write a short answer.");
  return withTx(async (conn) => {
    const intro = await lockAsParty(conn, founderId, introId, "founder");
    if (isFail(intro)) return intro;
    return move(conn, intro, "awaiting_recipient", "founder", founderId, { clarification_answer: text });
  });
}

// ------------------------------------------------------------- recipients

export type Decision = "accept" | "decline" | "clarify" | "mute";

export async function respondToInvitation(recipientId: string, introId: string, decision: Decision, raw: Record<string, unknown>): Promise<Result<{ status: IntroStatus }>> {
  return withTx(async (conn) => {
    const intro = await lockAsParty(conn, recipientId, introId, "recipient");
    if (isFail(intro)) return intro;
    if (intro.expires_at && new Date(intro.expires_at).getTime() < Date.now() && intro.status !== "expired") {
      // Commit the expiry (a failure result would roll it back); callers show "expired" for this status.
      return move(conn, intro, "expired", "system", null);
    }
    const now = new Date().toISOString().slice(0, 19).replace("T", " ");

    if (decision === "accept") {
      if (raw.shareEmail !== true) return fail("invalid", "Tick the box to share your email so you can be introduced.");
      const accepted = await move(conn, intro, "accepted", "recipient", recipientId, { decided_at: now });
      if (!accepted.ok) return accepted;
      await logConsent(conn, recipientId, "connect_share_email", true, intro.id);
      // Both sides have now agreed: the system shares contact details in-app (no external send).
      return move(conn, intro, "intro_sent", "system", null, { contact_shared_at: now }, { channel: "in_app" });
    }
    if (decision === "clarify") {
      const q = clean(raw.question, 500);
      if (q.length < 5) return fail("invalid", "Write your question.");
      return move(conn, intro, "clarification_requested", "recipient", recipientId, { clarification_question: q });
    }
    // decline and mute both decline this request; the reason stays private.
    const declined = await move(conn, intro, "declined", "recipient", recipientId, { decided_at: now, decline_note: clean(raw.note, 500) || null });
    if (!declined.ok) return declined;
    if (raw.block === true) {
      await conn.execute("INSERT IGNORE INTO connect_blocks (blocker_id, blocked_id) VALUES (?, ?)", [recipientId, intro.founder_id]);
      await audit(conn, recipientId, "member.blocked", "intro", intro.id);
    }
    if (decision === "mute") {
      await conn.execute("UPDATE connect_preferences SET paused_at = COALESCE(paused_at, UTC_TIMESTAMP()) WHERE member_id = ?", [recipientId]);
      await audit(conn, recipientId, "preferences.paused", "preferences", recipientId);
    }
    return declined;
  });
}

// ------------------------------------------------------------- after the introduction

export async function updateConversation(memberId: string, introId: string, to: "conversation_scheduled" | "conversation_completed" | "closed"): Promise<Result<{ status: IntroStatus }>> {
  return withTx(async (conn) => {
    const intro = await lockAsParty(conn, memberId, introId, "either");
    if (isFail(intro)) return intro;
    return move(conn, intro, to, intro.founder_id === memberId ? "founder" : "recipient", memberId);
  });
}

const ENUMS = {
  relevant: ["yes", "no", "not_sure"], spoke: ["yes", "no", "pending"], next_step: ["follow_up", "not_now", "closed"], opportunity: ["yes", "no", "too_early"],
} as const;

export async function saveOutcome(memberId: string, introId: string, raw: Record<string, unknown>): Promise<Result<undefined>> {
  const pick = <K extends keyof typeof ENUMS>(k: K, v: unknown) => ((ENUMS[k] as readonly string[]).includes(v as string) ? (v as string) : null);
  const helpful = Number(raw.helpful);
  const values = {
    relevant: pick("relevant", raw.relevant), spoke: pick("spoke", raw.spoke), next_step: pick("next_step", raw.nextStep), opportunity: pick("opportunity", raw.opportunity),
    helpful: Number.isInteger(helpful) && helpful >= 1 && helpful <= 5 ? helpful : null,
    sale_reported: raw.sale === true ? 1 : raw.sale === false ? 0 : null,
    comment: clean(raw.comment, 500) || null,
  };
  if (Object.values(values).every((v) => v === null)) return fail("invalid", "Answer at least one question.");
  return withTx(async (conn) => {
    const intro = await lockAsParty(conn, memberId, introId, "either");
    if (isFail(intro)) return intro;
    if (!CONTACT_VISIBLE.includes(intro.status)) return fail("invalid_state", "Feedback opens once you've been introduced.");
    await conn.execute(
      `INSERT INTO connect_outcomes (id, intro_id, member_id, relevant, spoke, helpful, next_step, opportunity, sale_reported, comment)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE relevant = VALUES(relevant), spoke = VALUES(spoke), helpful = VALUES(helpful), next_step = VALUES(next_step),
         opportunity = VALUES(opportunity), sale_reported = VALUES(sale_reported), comment = VALUES(comment)`,
      [randomUUID(), intro.id, memberId, values.relevant, values.spoke, values.helpful, values.next_step, values.opportunity, values.sale_reported, values.comment],
    );
    await audit(conn, memberId, "outcome.recorded", "intro", intro.id, { spoke: values.spoke, helpful: values.helpful });
    return ok(undefined);
  });
}

// ------------------------------------------------------------- system

/** Invitations past their window become "expired", never silently accepted. Safe to call often. */
export async function expireOverdue(): Promise<number> {
  return withTx(async (conn) => {
    const due = await rows<IntroRow>(conn, `SELECT * FROM connect_intro_requests WHERE status IN (${inList(RECIPIENT_PENDING)}) AND expires_at < UTC_TIMESTAMP() FOR UPDATE`);
    for (const intro of due) await move(conn, intro, "expired", "system", null);
    return due.length;
  });
}

// ------------------------------------------------------------- member views

export interface MemberIntro {
  id: string;
  role: "founder" | "recipient";
  purpose: Purpose;
  status: IntroStatus;
  goal: string;
  whyThisPerson: string;
  invitationText: string | null;
  clarificationQuestion: string | null;
  clarificationAnswer: string | null;
  otherParty: { name: string; email: string | null; offering: string | null; link: string | null } | null;
  expiresAt: Date | null;
  updatedAt: Date;
  myOutcome: { helpful: number | null; spoke: string | null } | null;
}

export async function listMyIntros(memberId: string): Promise<MemberIntro[]> {
  const list = await rows<RowDataPacket>(
    null,
    `SELECT r.*, f.full_name AS founder_name, f.email_normalized AS founder_email, t.full_name AS recipient_name, t.email_normalized AS recipient_email,
            gp.answers AS founder_answers, o.helpful AS my_helpful, o.spoke AS my_spoke
       FROM connect_intro_requests r
       JOIN member_accounts f ON f.id = r.founder_id
       JOIN member_accounts t ON t.id = r.recipient_id
       LEFT JOIN growth_profiles gp ON gp.member_id = r.founder_id
       LEFT JOIN connect_outcomes o ON o.intro_id = r.id AND o.member_id = ?
      WHERE (r.founder_id = ? OR (r.recipient_id = ? AND r.status NOT IN ('draft', 'submitted', 'under_review', 'withdrawn')))
      ORDER BY r.updated_at DESC LIMIT 100`,
    [memberId, memberId, memberId],
  );
  return list.map((r) => {
    const role = r.founder_id === memberId ? "founder" : "recipient";
    const contactOpen = r.contact_shared_at !== null && CONTACT_VISIBLE.includes(r.status);
    const founderAnswers = cleanAnswers(parseJson(r.founder_answers, {}));
    // The recipient sees who is asking and what they offer from the invitation onwards.
    // The founder sees the recipient's identity only once they've accepted.
    const otherParty = role === "recipient"
      ? { name: r.founder_name, email: contactOpen ? r.founder_email : null, offering: typeof founderAnswers.offering === "string" ? founderAnswers.offering : null, link: typeof founderAnswers.websiteUrl === "string" ? founderAnswers.websiteUrl : null }
      : contactOpen ? { name: r.recipient_name, email: r.recipient_email, offering: null, link: null } : null;
    return {
      id: r.id, role, purpose: r.purpose, status: r.status, goal: r.goal, whyThisPerson: r.why_this_person,
      invitationText: role === "recipient" ? r.invitation_text : null,
      clarificationQuestion: r.clarification_question, clarificationAnswer: r.clarification_answer,
      otherParty, expiresAt: r.expires_at, updatedAt: r.updated_at,
      myOutcome: r.my_helpful !== null || r.my_spoke !== null ? { helpful: r.my_helpful, spoke: r.my_spoke } : null,
    } satisfies MemberIntro;
  });
}

export interface Suggestion {
  id: string;
  purpose: Purpose;
  helpNote: string;
  industries: string[];
  reasons: string[];
}

/** A founder's operator-made suggestions, without the helper's name or contact details. */
export async function listMySuggestions(founderId: string): Promise<Suggestion[]> {
  const list = await rows<RowDataPacket>(
    null,
    `SELECT c.id, c.purpose, c.reasons, p.help_note, p.industries FROM connect_match_candidates c
       JOIN growth_profiles g ON g.id = c.profile_id
       JOIN connect_preferences p ON p.member_id = c.candidate_id
      WHERE g.member_id = ? AND c.status = 'suggested' AND p.paused_at IS NULL ORDER BY c.created_at DESC`,
    [founderId],
  );
  return list.map((r) => ({
    id: r.id, purpose: r.purpose, helpNote: r.help_note,
    industries: String(r.industries || "").split(",").filter(Boolean).map((k) => INDUSTRIES.find((i) => i.key === k)?.label ?? k),
    reasons: parseJson<string[]>(r.reasons, []).filter((x) => !/request.*left|chapter/i.test(x)), // operator-only signals stay with operators
  }));
}
