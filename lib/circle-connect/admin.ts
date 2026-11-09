import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { buildBrief, cleanAnswers, type Answers, type GrowthBrief, type Readiness, type ReadinessCheck } from "./assessment.ts";
import { canOperateOn, scopeFilter, type OperatorScope } from "./access.ts";
import { audit, fail, ok, parseJson, rows, withTx, type Result } from "./db.ts";
import { loadCandidateFacts } from "./intros.ts";
import { purposesFor, rankCandidates, type CandidateAssessment } from "./matching.ts";
import { RECIPIENT_PENDING, type IntroStatus, type Purpose } from "./states.ts";

// Operator queries. Every function takes an OperatorScope built on the server from the
// signed-in member's roles, and restricts rows to the chapters that scope allows.

const inList = (list: readonly string[]) => list.map((s) => `'${s}'`).join(",");

export const TRIAGE = ["new", "needs_info", "qualified", "referred", "closed"] as const;
export type Triage = (typeof TRIAGE)[number];
const READINESS: readonly Readiness[] = ["needs_clarity", "ready_for_guidance", "introduction_ready"];

export interface QueueFilters {
  q?: string;
  readiness?: string;
  triage?: string;
  model?: string;
  assigned?: "me" | "none" | "";
  page?: number;
}

export interface QueueRow {
  id: string;
  memberName: string;
  offering: string;
  model: string;
  stage: string;
  readiness: Readiness | null;
  triage: Triage;
  assignedName: string | null;
  submittedAt: Date | null;
  openIntros: number;
  status: string;
}

export const PAGE_SIZE = 20;

export async function listQueue(scope: OperatorScope, f: QueueFilters): Promise<{ rows: QueueRow[]; total: number; page: number }> {
  const where: string[] = ["g.status IN ('submitted', 'needs_update')"];
  const params: (string | number)[] = [];
  const s = scopeFilter(scope, "g");
  where.push(s.sql);
  params.push(...s.params);
  if (f.readiness && READINESS.includes(f.readiness as Readiness)) { where.push("g.readiness = ?"); params.push(f.readiness); }
  if (f.triage && TRIAGE.includes(f.triage as Triage)) { where.push("g.triage_status = ?"); params.push(f.triage); }
  else where.push("g.triage_status <> 'closed'");
  if (f.model && /^[a-z0-9_]{2,20}$/.test(f.model)) { where.push("JSON_UNQUOTE(JSON_EXTRACT(g.answers, '$.businessModel')) = ?"); params.push(f.model); }
  if (f.assigned === "me") { where.push("g.assigned_to = ?"); params.push(scope.memberId); }
  if (f.assigned === "none") where.push("g.assigned_to IS NULL");
  if (f.q && f.q.trim()) {
    const like = `%${f.q.trim().slice(0, 60).replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    where.push("(m.full_name LIKE ? OR JSON_UNQUOTE(JSON_EXTRACT(g.answers, '$.offering')) LIKE ?)");
    params.push(like, like);
  }
  const page = Math.max(1, Math.min(500, Math.floor(f.page ?? 1)));
  const sqlWhere = where.join(" AND ");
  const [count] = await rows<RowDataPacket>(null, `SELECT COUNT(*) AS n FROM growth_profiles g JOIN member_accounts m ON m.id = g.member_id WHERE ${sqlWhere}`, params);
  const list = await rows<RowDataPacket>(
    null,
    `SELECT g.id, g.answers, g.readiness, g.triage_status, g.submitted_at, g.status, m.full_name, a.full_name AS assigned_name,
            (SELECT COUNT(*) FROM connect_intro_requests r WHERE r.founder_id = g.member_id AND r.status IN ('submitted', 'under_review', ${inList(RECIPIENT_PENDING)})) AS open_intros
       FROM growth_profiles g JOIN member_accounts m ON m.id = g.member_id LEFT JOIN member_accounts a ON a.id = g.assigned_to
      WHERE ${sqlWhere}
      ORDER BY FIELD(g.triage_status, 'new', 'needs_info', 'qualified', 'referred', 'closed'), g.submitted_at ASC
      LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    params,
  );
  return {
    total: Number(count.n), page,
    rows: list.map((r) => {
      const b = buildBrief(cleanAnswers(parseJson(r.answers, {})));
      return { id: r.id, memberName: r.full_name || "Member", offering: b.offering, model: b.model, stage: b.stage, readiness: r.readiness, triage: r.triage_status, assignedName: r.assigned_name, submittedAt: r.submitted_at, openIntros: Number(r.open_intros), status: r.status };
    }),
  };
}

export interface Kpis {
  activeCases: number;
  pendingTriage: number;
  introReady: number;
  awaitingRecipient: number;
  acceptanceRate: { accepted: number; decided: number };
  completedConversations: number;
  followUpsDue: number;
  feedbackCompletion: { withFeedback: number; introduced: number };
  assessments: { started: number; submitted: number };
}

/** Definitions are shown next to each number in the dashboard. Counts are scoped to the operator's chapters. */
export async function getKpis(scope: OperatorScope): Promise<Kpis> {
  const g = scopeFilter(scope, "g");
  const r = scopeFilter(scope, "r");
  const [p] = await rows<RowDataPacket>(
    null,
    `SELECT COUNT(*) AS started,
            SUM(g.status IN ('submitted', 'needs_update')) AS submitted,
            SUM(g.status IN ('submitted', 'needs_update') AND g.triage_status <> 'closed') AS active,
            SUM(g.status IN ('submitted', 'needs_update') AND g.triage_status = 'new') AS pending,
            SUM(g.status IN ('submitted', 'needs_update') AND g.readiness = 'introduction_ready' AND g.triage_status <> 'closed') AS ready
       FROM growth_profiles g WHERE ${g.sql}`,
    g.params,
  );
  const [i] = await rows<RowDataPacket>(
    null,
    `SELECT SUM(r.status IN (${inList(RECIPIENT_PENDING)})) AS awaiting,
            SUM(r.decided_at IS NOT NULL AND r.contact_shared_at IS NOT NULL) AS accepted,
            SUM(r.decided_at IS NOT NULL) AS decided,
            SUM(r.status = 'conversation_completed' OR (r.status = 'closed' AND EXISTS (SELECT 1 FROM connect_outcomes o WHERE o.intro_id = r.id AND o.spoke = 'yes'))) AS completed,
            SUM(r.status IN ('intro_sent', 'conversation_scheduled') AND r.updated_at < UTC_TIMESTAMP() - INTERVAL 7 DAY) AS follow_ups,
            SUM(r.contact_shared_at IS NOT NULL) AS introduced,
            SUM(r.contact_shared_at IS NOT NULL AND EXISTS (SELECT 1 FROM connect_outcomes o WHERE o.intro_id = r.id)) AS with_feedback
       FROM connect_intro_requests r WHERE ${r.sql}`,
    r.params,
  );
  const n = (v: unknown) => Number(v ?? 0);
  return {
    activeCases: n(p.active), pendingTriage: n(p.pending), introReady: n(p.ready), awaitingRecipient: n(i.awaiting),
    acceptanceRate: { accepted: n(i.accepted), decided: n(i.decided) }, completedConversations: n(i.completed), followUpsDue: n(i.follow_ups),
    feedbackCompletion: { withFeedback: n(i.with_feedback), introduced: n(i.introduced) }, assessments: { started: n(p.started), submitted: n(p.submitted) },
  };
}

export interface CaseIntro {
  id: string; recipientName: string; purpose: Purpose; status: IntroStatus; goal: string; whyThisPerson: string; note: string;
  invitationText: string | null; clarificationQuestion: string | null; clarificationAnswer: string | null; declineNote: string | null;
  expiresAt: Date | null; createdAt: Date;
}

export interface CaseDetail {
  id: string;
  member: { id: string; name: string; email: string; status: string };
  answers: Answers;
  brief: GrowthBrief;
  readiness: Readiness | null;
  checks: ReadinessCheck[];
  override: { by: string | null; reason: string | null };
  triage: Triage;
  assignedTo: string | null;
  operatorNote: string | null;
  version: number;
  status: string;
  submittedAt: Date | null;
  intros: CaseIntro[];
  suggestions: { id: string; candidateId: string; candidateName: string; purpose: Purpose; tier: string; status: string; reasons: string[] }[];
  timeline: { action: string; actorName: string | null; at: Date; detail: Record<string, unknown> | null }[];
  purposes: Purpose[];
}

export async function getCase(scope: OperatorScope, profileId: string): Promise<Result<CaseDetail>> {
  const [g] = await rows<RowDataPacket>(
    null,
    `SELECT g.*, m.full_name, m.email_normalized, m.status AS member_status, v.answers AS submitted_answers, o.full_name AS override_name
       FROM growth_profiles g JOIN member_accounts m ON m.id = g.member_id
       LEFT JOIN growth_assessment_versions v ON v.profile_id = g.id AND v.version = g.version
       LEFT JOIN member_accounts o ON o.id = g.readiness_overridden_by
      WHERE g.id = ?`,
    [profileId],
  );
  if (!g || g.status === "draft") return fail("not_found", "Case not found.");
  if (!canOperateOn(scope, g.chapter_id)) return fail("forbidden", "This case is outside your chapters.");
  // Operators review the last *submitted* version, not an unsubmitted edit in progress.
  const answers = cleanAnswers(parseJson(g.submitted_answers ?? g.answers, {}));
  const intros = await rows<RowDataPacket>(null, "SELECT r.*, t.full_name AS recipient_name FROM connect_intro_requests r JOIN member_accounts t ON t.id = r.recipient_id WHERE r.founder_id = ? ORDER BY r.created_at DESC", [g.member_id]);
  const sugg = await rows<RowDataPacket>(null, "SELECT c.*, m.full_name FROM connect_match_candidates c JOIN member_accounts m ON m.id = c.candidate_id WHERE c.profile_id = ? ORDER BY c.created_at DESC", [g.id]);
  const ids = [g.id, ...intros.map((r) => r.id as string), ...sugg.map((c) => c.id as string)];
  const timeline = await rows<RowDataPacket>(
    null,
    `SELECT e.action, e.created_at, e.detail, a.full_name FROM audit_events e LEFT JOIN member_accounts a ON a.id = e.actor_id
      WHERE e.entity_id IN (${ids.map(() => "?").join(",")}) ORDER BY e.created_at DESC LIMIT 200`,
    ids,
  );
  return ok({
    id: g.id, member: { id: g.member_id, name: g.full_name || "Member", email: g.email_normalized, status: g.member_status },
    answers, brief: buildBrief(answers), readiness: g.readiness, checks: parseJson<ReadinessCheck[]>(g.readiness_reasons, []),
    override: { by: g.override_name, reason: g.readiness_override_reason }, triage: g.triage_status, assignedTo: g.assigned_to,
    operatorNote: g.operator_note, version: g.version, status: g.status, submittedAt: g.submitted_at, purposes: purposesFor(answers),
    intros: intros.map((r) => ({
      id: r.id, recipientName: r.recipient_name, purpose: r.purpose, status: r.status, goal: r.goal, whyThisPerson: r.why_this_person, note: r.note,
      invitationText: r.invitation_text, clarificationQuestion: r.clarification_question, clarificationAnswer: r.clarification_answer,
      declineNote: r.decline_note, expiresAt: r.expires_at, createdAt: r.created_at,
    })),
    suggestions: sugg.map((c) => ({ id: c.id, candidateId: c.candidate_id, candidateName: c.full_name, purpose: c.purpose, tier: c.tier, status: c.status, reasons: parseJson<string[]>(c.reasons, []) })),
    timeline: timeline.map((e) => ({ action: e.action, actorName: e.full_name, at: e.created_at, detail: parseJson<Record<string, unknown> | null>(e.detail, null) })),
  });
}

/** Ranked, explained candidates for one purpose, including who was excluded and why. */
export async function candidatesForCase(scope: OperatorScope, profileId: string, purpose: Purpose): Promise<Result<CandidateAssessment[]>> {
  const [g] = await rows<RowDataPacket>(null, "SELECT g.member_id, g.chapter_id, g.status, v.answers FROM growth_profiles g LEFT JOIN growth_assessment_versions v ON v.profile_id = g.id AND v.version = g.version WHERE g.id = ?", [profileId]);
  if (!g || g.status === "draft") return fail("not_found", "Case not found.");
  if (!canOperateOn(scope, g.chapter_id)) return fail("forbidden", "This case is outside your chapters.");
  const facts = await loadCandidateFacts(null, g.member_id);
  return ok(rankCandidates({ memberId: g.member_id, chapterId: g.chapter_id, answers: cleanAnswers(parseJson(g.answers, {})) }, facts, purpose));
}

export interface TriageUpdate {
  triage?: string;
  assignToMe?: boolean;
  unassign?: boolean;
  readiness?: string;
  overrideReason?: string;
  note?: string;
}

export async function updateTriage(scope: OperatorScope, profileId: string, u: TriageUpdate): Promise<Result<undefined>> {
  return withTx(async (conn) => {
    const [g] = await rows<RowDataPacket>(conn, "SELECT id, chapter_id, status, readiness, triage_status FROM growth_profiles WHERE id = ? FOR UPDATE", [profileId]);
    if (!g || g.status === "draft") return fail("not_found", "Case not found.");
    if (!canOperateOn(scope, g.chapter_id)) return fail("forbidden", "This case is outside your chapters.");
    const sets: string[] = [];
    const params: (string | null)[] = [];
    const detail: Record<string, unknown> = {};

    if (u.triage !== undefined) {
      if (!TRIAGE.includes(u.triage as Triage)) return fail("invalid", "Unknown triage status.");
      sets.push("triage_status = ?"); params.push(u.triage); detail.triage = { from: g.triage_status, to: u.triage };
    }
    if (u.assignToMe) { sets.push("assigned_to = ?"); params.push(scope.memberId); detail.assigned = "self"; }
    else if (u.unassign) { sets.push("assigned_to = NULL"); detail.assigned = null; }
    if (u.readiness !== undefined && u.readiness !== g.readiness) {
      if (!READINESS.includes(u.readiness as Readiness)) return fail("invalid", "Unknown readiness.");
      const reason = (u.overrideReason ?? "").replace(/\s+/g, " ").trim().slice(0, 500);
      if (reason.length < 10) return fail("invalid", "Explain why you're changing readiness (at least 10 characters). It's kept in the audit trail.");
      sets.push("readiness = ?", "readiness_overridden_by = ?", "readiness_override_reason = ?");
      params.push(u.readiness, scope.memberId, reason);
      detail.readiness = { from: g.readiness, to: u.readiness, reason };
    }
    if (u.note !== undefined) { sets.push("operator_note = ?"); params.push(u.note.trim().slice(0, 4000) || null); detail.note = "updated"; }
    if (sets.length === 0) return fail("invalid", "Nothing to change.");
    await conn.execute(`UPDATE growth_profiles SET ${sets.join(", ")} WHERE id = ?`, [...params, profileId]);
    await audit(conn, scope.memberId, detail.readiness ? "case.readiness_overridden" : "case.triaged", "growth_profile", profileId, detail);
    return ok(undefined);
  });
}
