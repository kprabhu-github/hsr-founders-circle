import "server-only";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db.ts";
import { SUBMISSION_LIMITS, type SubmissionInput, type SubmissionKind } from "./resource-submissions-options.ts";

// Members can have a few open (pending) submissions of each kind, so a single
// account can't flood the organizers' queue. Every query is parameterized.

export type CreateSubmissionResult = { status: "created"; id: string } | { status: "too_many_open" };

export async function countOpenSubmissions(memberId: string, kind: SubmissionKind): Promise<number> {
  const [rows] = await getDb().execute<RowDataPacket[]>(
    "SELECT COUNT(*) AS open_count FROM resource_submissions WHERE member_id = ? AND kind = ? AND status = 'pending'",
    [memberId, kind],
  );
  return Number(rows[0]?.open_count ?? 0);
}

export async function createSubmission(memberId: string, input: SubmissionInput): Promise<CreateSubmissionResult> {
  if ((await countOpenSubmissions(memberId, input.kind)) >= SUBMISSION_LIMITS.maxOpenPerKind) {
    return { status: "too_many_open" };
  }
  const id = randomUUID();
  await getDb().execute(
    "INSERT INTO resource_submissions (id, member_id, kind, title, details, link_url) VALUES (?, ?, ?, ?, ?, ?)",
    [id, memberId, input.kind, input.title, input.details, input.linkUrl],
  );
  return { status: "created", id };
}
