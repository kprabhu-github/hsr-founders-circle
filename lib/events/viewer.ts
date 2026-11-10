import "server-only";
import { cache } from "react";
import { getCurrentMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getEventScope } from "./access";
import type { Viewer } from "./store";

const ANONYMOUS: Viewer = { isMember: false, scope: null, member: null };

/**
 * Who is looking at an event page: decides members-only events and organizer draft previews.
 * If the database can't be reached, the visitor is treated as signed out: they see public
 * events only, never more than they're allowed.
 */
export const getViewer = cache(async (): Promise<Viewer> => {
  if (!isDatabaseConfigured()) return ANONYMOUS;
  try {
    const member = await getCurrentMember();
    if (!member || member.status === "suspended" || member.status === "deleted") return ANONYMOUS;
    return { isMember: member.status === "active", scope: await getEventScope(member.id), member: { id: member.id, status: member.status } };
  } catch (error) {
    console.error("[events] could not identify the visitor; showing public events only", error);
    return ANONYMOUS;
  }
});
