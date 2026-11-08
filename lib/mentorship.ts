import "server-only";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db.ts";
import type { MentorApplicationInput, MentorshipRequestInput } from "./mentorship-options.ts";

// Mentorship data access. Every query is parameterized. A member can have one open
// (pending) application and one open request at a time; the database enforces it.

export type SaveResult = { status: "created"; id: string } | { status: "already_open" };

export interface OpenItem {
  id: string;
  createdAt: Date;
}

function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "ER_DUP_ENTRY";
}

export async function findOpenMentorApplication(memberId: string): Promise<OpenItem | null> {
  const [rows] = await getDb().execute<RowDataPacket[]>(
    "SELECT id, created_at FROM mentor_applications WHERE member_id = ? AND status = 'pending' LIMIT 1",
    [memberId],
  );
  return rows[0] ? { id: rows[0].id as string, createdAt: rows[0].created_at as Date } : null;
}

export async function findOpenMentorshipRequest(memberId: string): Promise<OpenItem | null> {
  const [rows] = await getDb().execute<RowDataPacket[]>(
    "SELECT id, created_at FROM mentorship_requests WHERE member_id = ? AND status = 'pending' LIMIT 1",
    [memberId],
  );
  return rows[0] ? { id: rows[0].id as string, createdAt: rows[0].created_at as Date } : null;
}

export async function createMentorApplication(memberId: string, input: MentorApplicationInput): Promise<SaveResult> {
  const id = randomUUID();
  try {
    await getDb().execute(
      `INSERT INTO mentor_applications
         (id, member_id, expertise, experience_years, job_title, linkedin_url, availability, formats, about)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, memberId, input.expertise.join(","), input.experienceYears, input.jobTitle, input.linkedinUrl, input.availability, input.formats.join(","), input.about],
    );
    return { status: "created", id };
  } catch (error) {
    if (isDuplicateKey(error)) return { status: "already_open" };
    throw error;
  }
}

export async function createMentorshipRequest(memberId: string, input: MentorshipRequestInput): Promise<SaveResult> {
  const id = randomUUID();
  try {
    await getDb().execute(
      `INSERT INTO mentorship_requests (id, member_id, topic, company_stage, challenge, preferred_format)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, memberId, input.topic, input.companyStage, input.challenge, input.preferredFormat],
    );
    return { status: "created", id };
  } catch (error) {
    if (isDuplicateKey(error)) return { status: "already_open" };
    throw error;
  }
}
