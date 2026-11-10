import "server-only";
import { isAiConfigured, runStructured } from "../idea-tools/ai/claude.server.ts";
import type { OperatorScope } from "./access.ts";
import { candidatesForCase, getCase } from "./admin.ts";
import { MATCH_SYSTEM, MatchNotesSchema, buildMatchPrompt, isMemberAiEnabled, mapNotes, pickForNotes, type MatchNote } from "./ai-notes.ts";
import { audit, fail, ok, withTx, type Result } from "./db.ts";
import { loadCandidateFacts } from "./intros.ts";
import type { Purpose } from "./states.ts";

/**
 * Drafts AI notes for the top eligible candidates on one case. Scope checks come from
 * getCase/candidatesForCase. The notes are returned to the operator and never stored; the
 * audit trail records that member data was sent to the AI provider, and for how many people.
 */
export async function draftMatchNotes(scope: OperatorScope, profileId: string, purpose: Purpose): Promise<Result<MatchNote[]>> {
  // The gate lives here too, so no future caller can send member data with the switch off.
  if (!isAiConfigured() || !isMemberAiEnabled()) return fail("not_eligible", "AI notes are switched off on this server.");
  const c = await getCase(scope, profileId);
  if (!c.ok) return c;
  const ranked = await candidatesForCase(scope, profileId, purpose);
  if (!ranked.ok) return ranked;

  const facts = await loadCandidateFacts(null, c.data.member.id);
  const picked = pickForNotes(ranked.data, facts);
  if (picked.length === 0) return fail("not_eligible", "No eligible candidates to write notes for.");

  // Logged before the call: once the request is sent, the data has left the server, whatever the outcome.
  await withTx((conn) => audit(conn, scope.memberId, "ai.match_notes", "growth_profile", profileId, { purpose, candidates: picked.length }));
  const output = await runStructured(MatchNotesSchema, MATCH_SYSTEM, buildMatchPrompt(c.data.brief, purpose, picked, c.data.member.name));
  return ok(mapNotes(picked, output));
}
