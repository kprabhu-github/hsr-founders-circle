// The "raise workspace": what the founder typed into the Prepare-the-raise tools, kept in
// their own browser so each tool can pick up where the last one stopped. This file is the
// pure part (shape, parsing, merging); components/idea-tools/raise-store.ts does the storage.

export const WORKSPACE_VERSION = 1;

/** Text-field values exactly as typed, keyed by field name. */
export type FieldValues = Record<string, string>;

export type DataRoomStatus = "ready" | "in_progress" | "missing" | "not_needed";
export const DATA_ROOM_STATUSES: readonly DataRoomStatus[] = ["missing", "in_progress", "ready", "not_needed"];

export interface RaiseWorkspace {
  version: typeof WORKSPACE_VERSION;
  model: FieldValues;
  dilution: FieldValues;
  dataRoom: Record<string, DataRoomStatus>;
  stage: RoundStage;
  profile: FieldValues; // the company story the AI tools share: problem, traction, team…
  brief: FieldValues; // investor-fit brief answers
}

export type RoundStage = "pre_seed" | "seed";
export type WorkspaceSection = "model" | "dilution" | "dataRoom" | "stage" | "profile" | "brief";

export function emptyWorkspace(): RaiseWorkspace {
  return { version: WORKSPACE_VERSION, model: {}, dilution: {}, dataRoom: {}, stage: "pre_seed", profile: {}, brief: {} };
}

const MAX_KEYS = 100;
const MAX_KEY_LENGTH = 64;
const MAX_NUMBER_LENGTH = 32; // numeric fields
export const MAX_TEXT_LENGTH = 1500; // profile and brief text

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Keeps only short string values under short keys; anything else is dropped, not trusted. */
function cleanFields(raw: unknown, maxLength: number): FieldValues {
  if (!isRecord(raw)) return {};
  const out: FieldValues = {};
  for (const [key, value] of Object.entries(raw).slice(0, MAX_KEYS)) {
    if (key !== "__proto__" && key.length <= MAX_KEY_LENGTH && typeof value === "string" && value.length <= maxLength) out[key] = value;
  }
  return out;
}

function cleanStatuses(raw: unknown): Record<string, DataRoomStatus> {
  if (!isRecord(raw)) return {};
  const out: Record<string, DataRoomStatus> = {};
  for (const [key, value] of Object.entries(raw).slice(0, MAX_KEYS)) {
    if (key !== "__proto__" && key.length <= MAX_KEY_LENGTH && DATA_ROOM_STATUSES.includes(value as DataRoomStatus)) out[key] = value as DataRoomStatus;
  }
  return out;
}

/**
 * Reads a saved or imported workspace. Never throws: bad JSON, an unknown version or a
 * wrong shape all give an empty workspace, and stray fields are dropped.
 */
export function parseWorkspace(text: string | null | undefined): RaiseWorkspace {
  if (!text) return emptyWorkspace();
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return emptyWorkspace();
  }
  if (!isRecord(raw) || raw.version !== WORKSPACE_VERSION) return emptyWorkspace();
  return {
    version: WORKSPACE_VERSION,
    model: cleanFields(raw.model, MAX_NUMBER_LENGTH),
    dilution: cleanFields(raw.dilution, MAX_NUMBER_LENGTH),
    dataRoom: cleanStatuses(raw.dataRoom),
    stage: raw.stage === "seed" ? "seed" : "pre_seed",
    profile: cleanFields(raw.profile, MAX_TEXT_LENGTH),
    brief: cleanFields(raw.brief, MAX_TEXT_LENGTH),
  };
}

/** Returns a new workspace with one section replaced. */
export function withSection<S extends WorkspaceSection>(ws: RaiseWorkspace, section: S, value: RaiseWorkspace[S]): RaiseWorkspace {
  return { ...ws, [section]: value };
}

export function isWorkspaceEmpty(ws: RaiseWorkspace): boolean {
  return [ws.model, ws.dilution, ws.dataRoom, ws.profile, ws.brief].every((s) => Object.keys(s).length === 0);
}
