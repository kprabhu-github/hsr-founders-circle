"use server";

import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getEventScope, type EventScope } from "@/lib/events/access";
import { validateEventInput } from "@/lib/events/input";
import { changeEventStatus, createEvent, updateEvent, type StatusChange } from "@/lib/events/store";
import { invalidateEventSearchCache } from "@/lib/search/with-events";
import { isPaymentsConfigured } from "@/lib/payments/razorpay";
import { sendQueuedSoon } from "@/lib/email/send-soon";
import { approveAndSend, discardAnnouncement, draftAnnouncement, validateAnnouncement } from "@/lib/email/announcements";
import { addWalkIn, getDoorList, scanTicket, setCheckedIn, type ScanResult } from "@/lib/events/checkin-store";
import { decideRegistration, type GuestDecision } from "@/lib/events/registrations-store";
import { STATUS_LABEL, type Question } from "@/lib/events/registration";

// Organizers only. The role and chapter are re-read from the database on every call, and the
// store checks the chapter again inside the transaction.

export type EventActionResult = { ok: true; message: string; id?: string; sequence?: number; questions?: Question[] } | { ok: false; message: string; field?: string | null };

async function organizerScope(): Promise<EventScope | null> {
  if (!isDatabaseConfigured()) return null;
  const m = await getCurrentMember();
  if (!m || m.status === "suspended" || m.status === "deleted") return null;
  return getEventScope(m.id);
}

const DENIED: EventActionResult = { ok: false, message: "Only Super Admins, Chapter Admins and Organizers can manage events." };

function refresh(): void {
  sendQueuedSoon();
  invalidateEventSearchCache();
  revalidatePath("/admin/events");
  revalidatePath("/events");
}

export async function saveEventAction(id: string | null, values: unknown, expectedSequence: number | null = null): Promise<EventActionResult> {
  const scope = await organizerScope();
  if (!scope) return DENIED;
  const input = validateEventInput(values);
  if (!input.ok) return { ok: false, message: input.message, field: input.field };
  if (input.data.price !== null && !isPaymentsConfigured()) return { ok: false, message: "Paid tickets need Razorpay set up on this server first. Leave the price blank for a free event.", field: "price" };

  if (id === null) {
    const created = await createEvent(scope, input.data);
    if (!created.ok) return { ok: false, message: created.message };
    refresh();
    return { ok: true, message: "Draft saved. Publish it when it's ready.", id: created.data.id };
  }
  if (!Number.isInteger(expectedSequence)) return { ok: false, message: "Reload the page and try again." };
  const updated = await updateEvent(scope, String(id), input.data, Number(expectedSequence));
  if (!updated.ok) return { ok: false, message: updated.message };
  refresh();
  return { ok: true, message: "Changes saved.", sequence: updated.data.sequence, questions: updated.data.questions };
}

const CHANGES: Record<StatusChange, string> = {
  publish: "Published. It now shows on the events calendar.",
  unpublish: "Moved back to draft. It no longer shows publicly.",
  cancel: "Cancelled. It stays on the calendar, marked as cancelled.",
};

export async function changeEventStatusAction(id: string, change: string): Promise<EventActionResult> {
  const scope = await organizerScope();
  if (!scope) return DENIED;
  if (!(change in CHANGES)) return { ok: false, message: "Unknown change." };
  const result = await changeEventStatus(scope, String(id), change as StatusChange);
  if (!result.ok) return { ok: false, message: result.message };
  refresh();
  return { ok: true, message: CHANGES[change as StatusChange] };
}

export async function decideGuestAction(eventId: string, registrationId: string, decision: string): Promise<EventActionResult> {
  const scope = await organizerScope();
  if (!scope) return DENIED;
  if (decision !== "approve" && decision !== "decline") return { ok: false, message: "Unknown decision." };
  const result = await decideRegistration(scope, String(eventId), String(registrationId), decision as GuestDecision);
  if (!result.ok) return { ok: false, message: result.message };
  sendQueuedSoon();
  revalidatePath(`/admin/events/${eventId}/guests`);
  return { ok: true, message: `${STATUS_LABEL[result.data.status]}.` };
}

export async function draftAnnouncementAction(eventId: string, subject: string, body: string, audience: string): Promise<EventActionResult> {
  const scope = await organizerScope();
  if (!scope) return DENIED;
  const input = validateAnnouncement({ subject, body, audience });
  if (!input.ok) return { ok: false, message: input.message };
  const r = await draftAnnouncement(scope, String(eventId), input.data);
  if (!r.ok) return { ok: false, message: r.message };
  revalidatePath(`/admin/events/${eventId}/guests`);
  return { ok: true, message: "Draft saved. Another organizer needs to approve it before it's sent." };
}

export async function approveAnnouncementAction(eventId: string, announcementId: string): Promise<EventActionResult> {
  const scope = await organizerScope();
  if (!scope) return DENIED;
  const r = await approveAndSend(scope, String(announcementId));
  if (!r.ok) return { ok: false, message: r.message };
  sendQueuedSoon();
  revalidatePath(`/admin/events/${eventId}/guests`);
  return { ok: true, message: r.data.sent === 1 ? "Approved. Sending to 1 guest." : `Approved. Sending to ${r.data.sent} guests.` };
}

export async function discardAnnouncementAction(eventId: string, announcementId: string): Promise<EventActionResult> {
  const scope = await organizerScope();
  if (!scope) return DENIED;
  const r = await discardAnnouncement(scope, String(announcementId));
  if (!r.ok) return { ok: false, message: r.message };
  revalidatePath(`/admin/events/${eventId}/guests`);
  return { ok: true, message: "Draft discarded." };
}

/** What the check-in screen shows after a scan or typed code. Dates are sent as text. */
export type ScanView = Exclude<ScanResult, { kind: "already" }> | { kind: "already"; registrationId: string; name: string; at: string } | { kind: "error"; message: string };

export async function scanTicketAction(eventId: string, raw: string): Promise<ScanView> {
  const scope = await organizerScope();
  if (!scope) return { kind: "error", message: DENIED.message };
  const r = await scanTicket(scope, String(eventId), String(raw ?? ""));
  if (!r.ok) return { kind: "error", message: r.message };
  if (r.data.kind === "checked_in") revalidatePath(`/admin/events/${eventId}/guests`);
  return r.data.kind === "already" ? { ...r.data, at: new Date(r.data.at).toISOString() } : r.data;
}

export async function setCheckedInAction(eventId: string, registrationId: string, checkedIn: boolean): Promise<EventActionResult> {
  const scope = await organizerScope();
  if (!scope) return DENIED;
  const r = await setCheckedIn(scope, String(eventId), String(registrationId), checkedIn === true);
  if (!r.ok) return { ok: false, message: r.message };
  revalidatePath(`/admin/events/${eventId}/guests`);
  return { ok: true, message: checkedIn ? `${r.data.name} is checked in.` : `Check-in undone for ${r.data.name}.` };
}

export async function addWalkInAction(eventId: string, email: string): Promise<EventActionResult & { guest?: { id: string; name: string; email: string; walkIn: boolean } }> {
  const scope = await organizerScope();
  if (!scope) return DENIED;
  const r = await addWalkIn(scope, String(eventId), email);
  if (!r.ok) return { ok: false, message: r.message };
  revalidatePath(`/admin/events/${eventId}/guests`);
  return { ok: true, message: `${r.data.name} is in and checked in.`, guest: r.data };
}

/** The door list as it is now, for desks on several phones to stay in step. */
export async function doorListAction(eventId: string): Promise<{ id: string; name: string; email: string; checkedIn: boolean; walkIn: boolean }[] | null> {
  const scope = await organizerScope();
  if (!scope) return null;
  const door = await getDoorList(scope, String(eventId));
  return door ? door.guests.map((g) => ({ id: g.id, name: g.name, email: g.email, checkedIn: g.checkedInAt !== null, walkIn: g.walkIn })) : null;
}
