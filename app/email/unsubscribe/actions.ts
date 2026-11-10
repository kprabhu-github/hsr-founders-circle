"use server";

import { isDatabaseConfigured } from "@/lib/db";
import { setReminderPreference, stopUpdates } from "@/lib/email/reminders";
import { emailTokenSecret, readUnsubscribeToken } from "@/lib/email/tokens";

export async function unsubscribeAction(token: string): Promise<{ ok: boolean; message: string }> {
  const target = readUnsubscribeToken(String(token), emailTokenSecret());
  if (!target || !isDatabaseConfigured()) return { ok: false, message: "This link isn't valid any more." };
  if (target.kind === "reminders") {
    if (!(await setReminderPreference(target.id, false))) return { ok: false, message: "We couldn't find that account." };
    return { ok: true, message: "Done. You won't get event reminder emails. You can switch them back on in My events." };
  }
  const found = await stopUpdates(target.id);
  return found ? { ok: true, message: "Done. You won't get updates from the organizers about this event." } : { ok: false, message: "We couldn't find that registration." };
}
