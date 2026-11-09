import "server-only";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { ASSESSMENT_SCHEMA_VERSION, assessReadiness, cleanAnswers, INDUSTRIES, POLICY_VERSION, validateForSubmit, type Answers, type Readiness, type ReadinessCheck } from "./assessment.ts";
import { audit, fail, logConsent, ok, parseJson, rows, withTx, type Result } from "./db.ts";
import { LIMITS, PURPOSES, type Purpose } from "./states.ts";

// The founder's own customer-growth profile and their helper preferences.
// Every function takes the member id from the server session, never from the client.

export type ProfileStatus = "draft" | "submitted" | "needs_update" | "archived";

export interface OwnProfile {
  id: string;
  answers: Answers;
  status: ProfileStatus;
  readiness: Readiness | null;
  checks: ReadinessCheck[];
  version: number;
  submittedAt: Date | null;
  updatedAt: Date;
}

export async function getOwnProfile(memberId: string): Promise<OwnProfile | null> {
  const [r] = await rows<RowDataPacket>(null, "SELECT * FROM growth_profiles WHERE member_id = ?", [memberId]);
  if (!r) return null;
  return {
    id: r.id, answers: cleanAnswers(parseJson(r.answers, {})), status: r.status, readiness: r.readiness,
    checks: parseJson<ReadinessCheck[]>(r.readiness_reasons, []), version: r.version, submittedAt: r.submitted_at, updatedAt: r.updated_at,
  };
}

/** Autosave. Before the first submit the profile is a draft; after it, edits mark it "needs_update"
 *  and the last submitted version (in growth_assessment_versions) stays what operators review. */
export async function saveDraft(memberId: string, raw: unknown): Promise<Result<{ savedAt: Date }>> {
  const answers = cleanAnswers(raw);
  return withTx(async (conn) => {
    const [existing] = await rows<RowDataPacket>(conn, "SELECT id, status FROM growth_profiles WHERE member_id = ? FOR UPDATE", [memberId]);
    if (existing?.status === "archived") return fail("invalid_state", "This profile is archived.");
    if (!existing) {
      const id = randomUUID();
      await conn.execute("INSERT INTO growth_profiles (id, member_id, schema_version, answers) VALUES (?, ?, ?, ?)", [id, memberId, ASSESSMENT_SCHEMA_VERSION, JSON.stringify(answers)]);
      await audit(conn, memberId, "assessment.started", "growth_profile", id);
    } else {
      const status: ProfileStatus = existing.status === "draft" ? "draft" : "needs_update";
      await conn.execute("UPDATE growth_profiles SET answers = ?, status = ? WHERE id = ?", [JSON.stringify(answers), status, existing.id]);
    }
    return ok({ savedAt: new Date() });
  });
}

export async function submitAssessment(memberId: string, raw: unknown): Promise<Result<{ readiness: Readiness; version: number }> | { ok: false; code: "invalid"; message: string; stepId: string; errors: Record<string, string> }> {
  const check = validateForSubmit(raw);
  if (!check.ok) return { ok: false, code: "invalid", message: "Some answers need attention.", stepId: check.stepId, errors: check.errors };
  const { answers } = check;
  const result = assessReadiness(answers);

  return withTx(async (conn) => {
    const [member] = await rows<RowDataPacket>(conn, "SELECT primary_chapter_id, status FROM member_accounts WHERE id = ?", [memberId]);
    if (!member || member.status === "suspended" || member.status === "deleted") return fail("forbidden", "Your account can't submit right now.");
    let [profile] = await rows<RowDataPacket>(conn, "SELECT id, version, status FROM growth_profiles WHERE member_id = ? FOR UPDATE", [memberId]);
    if (profile?.status === "archived") return fail("invalid_state", "This profile is archived.");
    if (!profile) {
      const id = randomUUID();
      await conn.execute("INSERT INTO growth_profiles (id, member_id, schema_version, answers) VALUES (?, ?, ?, ?)", [id, memberId, ASSESSMENT_SCHEMA_VERSION, "{}"]);
      profile = { id, version: 0 } as RowDataPacket;
    }
    const version = Number(profile.version) + 1;
    const answersJson = JSON.stringify(answers);
    const reasonsJson = JSON.stringify(result.checks);
    await conn.execute(
      `UPDATE growth_profiles SET answers = ?, schema_version = ?, status = 'submitted', readiness = ?, readiness_reasons = ?,
              readiness_overridden_by = NULL, readiness_override_reason = NULL, chapter_id = ?, submitted_at = UTC_TIMESTAMP(), version = ?,
              triage_status = IF(triage_status = 'closed', 'new', triage_status)
        WHERE id = ?`,
      [answersJson, ASSESSMENT_SCHEMA_VERSION, result.readiness, reasonsJson, member.primary_chapter_id ?? null, version, profile.id],
    );
    await conn.execute(
      "INSERT INTO growth_assessment_versions (id, profile_id, version, schema_version, answers, readiness, readiness_reasons) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [randomUUID(), profile.id, version, ASSESSMENT_SCHEMA_VERSION, answersJson, result.readiness, reasonsJson],
    );
    await logConsent(conn, memberId, "connect_etiquette", true, profile.id);
    await logConsent(conn, memberId, "connect_suggest_me", answers.allowSuggest === true, profile.id);
    await audit(conn, memberId, "assessment.submitted", "growth_profile", profile.id, { version, readiness: result.readiness });
    return ok({ readiness: result.readiness, version });
  });
}

// ------------------------------------------------------------- helper preferences

export interface Preferences {
  purposes: Purpose[];
  industries: string[];
  helpNote: string;
  monthlyCap: number;
  paused: boolean;
}

const COLUMN: Record<Purpose, string> = { buyer: "as_buyer", connector: "as_connector", mentor: "as_mentor", partner: "as_partner" };

export async function getPreferences(memberId: string): Promise<Preferences> {
  const [r] = await rows<RowDataPacket>(null, "SELECT * FROM connect_preferences WHERE member_id = ?", [memberId]);
  if (!r) return { purposes: [], industries: [], helpNote: "", monthlyCap: LIMITS.recipientDefaultMonthlyCap, paused: false };
  return {
    purposes: PURPOSES.filter((p) => r[COLUMN[p]] === 1),
    industries: String(r.industries || "").split(",").filter(Boolean),
    helpNote: r.help_note, monthlyCap: r.monthly_cap, paused: r.paused_at !== null,
  };
}

export function cleanPreferences(raw: Record<string, unknown>): Preferences {
  const purposes = PURPOSES.filter((p) => Array.isArray(raw.purposes) && raw.purposes.includes(p));
  const industries = Array.isArray(raw.industries) ? [...new Set(raw.industries.filter((k): k is string => typeof k === "string" && INDUSTRIES.some((i) => i.key === k)))].slice(0, 6) : [];
  const helpNote = typeof raw.helpNote === "string" ? raw.helpNote.replace(/\s+/g, " ").trim().slice(0, 300) : "";
  const capNum = Number(raw.monthlyCap);
  const monthlyCap = Number.isInteger(capNum) ? Math.min(LIMITS.recipientMaxMonthlyCap, Math.max(1, capNum)) : LIMITS.recipientDefaultMonthlyCap;
  return { purposes, industries, helpNote, monthlyCap, paused: raw.paused === true };
}

/** Each opt-in and withdrawal is written to the consent ledger. Withdrawal applies to future matching at once. */
export async function savePreferences(memberId: string, raw: Record<string, unknown>): Promise<Result<Preferences>> {
  const next = cleanPreferences(raw);
  return withTx(async (conn) => {
    const [member] = await rows<RowDataPacket>(conn, "SELECT status FROM member_accounts WHERE id = ?", [memberId]);
    if (!member || member.status === "suspended" || member.status === "deleted") return fail("forbidden", "Your account can't change this right now.");
    const before = await getPreferences(memberId);
    await conn.execute(
      `INSERT INTO connect_preferences (member_id, as_buyer, as_connector, as_mentor, as_partner, industries, help_note, monthly_cap, paused_at, policy_version)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, IF(?, UTC_TIMESTAMP(), NULL), ?)
       ON DUPLICATE KEY UPDATE as_buyer = VALUES(as_buyer), as_connector = VALUES(as_connector), as_mentor = VALUES(as_mentor), as_partner = VALUES(as_partner),
         industries = VALUES(industries), help_note = VALUES(help_note), monthly_cap = VALUES(monthly_cap),
         paused_at = IF(?, COALESCE(paused_at, UTC_TIMESTAMP()), NULL), policy_version = VALUES(policy_version)`,
      [memberId, ...PURPOSES.map((p) => (next.purposes.includes(p) ? 1 : 0)), next.industries.join(","), next.helpNote, next.monthlyCap, next.paused ? 1 : 0, POLICY_VERSION, next.paused ? 1 : 0],
    );
    for (const p of PURPOSES) {
      const was = before.purposes.includes(p);
      const now = next.purposes.includes(p);
      if (was !== now) await logConsent(conn, memberId, `connect_as_${p}`, now);
    }
    await audit(conn, memberId, "preferences.updated", "preferences", memberId, { purposes: next.purposes, paused: next.paused, cap: next.monthlyCap });
    return ok(next);
  });
}
