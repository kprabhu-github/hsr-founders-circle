"use server";

import { getCurrentMember } from "@/lib/auth/session";
import { createSubmission } from "@/lib/resource-submissions";
import { SUBMISSION_LIMITS, validateSubmission, type SubmissionErrors } from "@/lib/resource-submissions-options";

export interface SubmissionFormState {
  status: "idle" | "error" | "success" | "too_many_open";
  message?: string;
  errors?: SubmissionErrors;
  values?: Record<string, string>;
}

const FIELDS = ["kind", "title", "details", "linkUrl", "consent"] as const;
const BLOCKED = new Set(["suspended", "deleted"]);

export async function submitResourceSubmission(_previous: SubmissionFormState, formData: FormData): Promise<SubmissionFormState> {
  const values: Record<string, string> = {};
  for (const field of FIELDS) {
    const value = formData.get(field);
    values[field] = typeof value === "string" ? value.slice(0, 5000) : "";
  }

  const member = await getCurrentMember();
  if (!member) return { status: "error", message: "Please sign in again to send this.", values };
  if (BLOCKED.has(member.status)) return { status: "error", message: "Your account isn't able to send this right now.", values };

  const result = validateSubmission(values);
  if (!result.ok) return { status: "error", message: "Please fix the highlighted fields.", errors: result.errors, values };

  try {
    const saved = await createSubmission(member.id, result.data);
    if (saved.status === "too_many_open") {
      return { status: "too_many_open", message: `You already have ${SUBMISSION_LIMITS.maxOpenPerKind} of these waiting for review. Organizers will get to them soon.` };
    }
  } catch (error) {
    console.error("[resources] could not save submission", { memberId: member.id, kind: result.data.kind, error });
    return { status: "error", message: "Something went wrong sending this. Please try again in a moment.", values };
  }
  return { status: "success" };
}
