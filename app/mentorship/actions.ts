"use server";

import { getCurrentMember } from "@/lib/auth/session";
import { createMentorApplication, createMentorshipRequest } from "@/lib/mentorship";
import { validateMentorApplication, validateMentorshipRequest, type FieldErrors, type RawForm } from "@/lib/mentorship-options";

// No revalidatePath after saving: the form shows its own thank-you state, and a fresh
// page load shows "already applied" via the open-application check on the page.
export interface FormState {
  status: "idle" | "error" | "success" | "already_open";
  message?: string;
  errors?: FieldErrors;
  values?: Record<string, string | string[]>;
}

const BLOCKED = new Set(["suspended", "deleted"]);
const MULTI_VALUE_FIELDS = new Set(["expertise", "formats"]);

function toRaw(formData: FormData): Record<string, string | string[]> {
  const raw: Record<string, string | string[]> = {};
  for (const key of new Set(formData.keys())) {
    if (key.startsWith("$ACTION")) continue;
    const values = formData.getAll(key).filter((v): v is string => typeof v === "string").map((v) => v.slice(0, 5000));
    raw[key] = MULTI_VALUE_FIELDS.has(key) ? values : values[0] ?? "";
  }
  return raw;
}

async function memberOrError(): Promise<{ memberId: string } | FormState> {
  const member = await getCurrentMember();
  if (!member) return { status: "error", message: "Please sign in again to submit this form." };
  if (BLOCKED.has(member.status)) return { status: "error", message: "Your account isn't able to submit this right now." };
  return { memberId: member.id };
}

export async function submitMentorApplication(_previous: FormState, formData: FormData): Promise<FormState> {
  const raw = toRaw(formData);
  const auth = await memberOrError();
  if ("status" in auth) return { ...auth, values: raw };

  const result = validateMentorApplication(raw as RawForm);
  if (!result.ok) return { status: "error", message: "Please fix the highlighted fields.", errors: result.errors, values: raw };

  try {
    const saved = await createMentorApplication(auth.memberId, result.data);
    if (saved.status === "already_open") return { status: "already_open" };
  } catch (error) {
    console.error("[mentorship] could not save mentor application", { memberId: auth.memberId, error });
    return { status: "error", message: "Something went wrong saving your application. Please try again in a moment.", values: raw };
  }
  return { status: "success" };
}

export async function submitMentorshipRequest(_previous: FormState, formData: FormData): Promise<FormState> {
  const raw = toRaw(formData);
  const auth = await memberOrError();
  if ("status" in auth) return { ...auth, values: raw };

  const result = validateMentorshipRequest(raw as RawForm);
  if (!result.ok) return { status: "error", message: "Please fix the highlighted fields.", errors: result.errors, values: raw };

  try {
    const saved = await createMentorshipRequest(auth.memberId, result.data);
    if (saved.status === "already_open") return { status: "already_open" };
  } catch (error) {
    console.error("[mentorship] could not save mentorship request", { memberId: auth.memberId, error });
    return { status: "error", message: "Something went wrong sending your request. Please try again in a moment.", values: raw };
  }
  return { status: "success" };
}
