// Week-by-week launch plan. Phase lengths are planning assumptions for a focused founder,
// stretched or compressed by how much time the team has.
import { addWeeks, type Invalid } from "./shared.ts";

export type Stage = "idea" | "prototype" | "beta";
export type Capacity = "part_time" | "solo_full_time" | "small_team";
export type PhaseKey = "validate" | "build" | "beta" | "prelaunch" | "launch" | "learn";

export const PHASES: Record<PhaseKey, { title: string; weeks: number; scales: boolean; tasks: string[] }> = {
  validate: { title: "Validate the problem", weeks: 3, scales: true, tasks: ["Talk to 15–20 people who have the problem", "Write down the one job your product must do", "Collect a waitlist or a few pre-orders"] },
  build: { title: "Build the smallest useful version", weeks: 8, scales: true, tasks: ["Cut the feature list to what the first ten users need", "Ship to yourself weekly", "Set up basic analytics and a feedback channel"] },
  beta: { title: "Private beta", weeks: 4, scales: true, tasks: ["Onboard 10–30 users by hand", "Fix what blocks them before adding features", "Ask who would be disappointed if it went away"] },
  prelaunch: { title: "Get ready to launch", weeks: 2, scales: false, tasks: ["Write the landing page from beta users' words", "Line up quotes or case studies from beta users", "Prepare launch posts and tell your network the date"] },
  launch: { title: "Launch week", weeks: 1, scales: false, tasks: ["Post where your customers already gather", "Reply to every comment and sign-up personally", "Track sign-ups, activation and drop-off daily"] },
  learn: { title: "Learn and adjust", weeks: 4, scales: false, tasks: ["Interview users who stayed and users who left", "Pick one metric to improve next", "Decide what to stop doing"] },
};

const PHASE_ORDER: PhaseKey[] = ["validate", "build", "beta", "prelaunch", "launch", "learn"];

export const CAPACITY_FACTOR: Record<Capacity, number> = { part_time: 1.8, solo_full_time: 1, small_team: 0.7 };

// What each stage has already done: skipped phases are dropped, the rest can be shortened.
const STAGE_PLAN: Record<Stage, Partial<Record<PhaseKey, number>>> = {
  idea: {},
  prototype: { validate: 0, build: 0.5 },
  beta: { validate: 0, build: 0, beta: 0.5 },
};

export interface TimelineInput { startDate: string; stage: Stage; capacity: Capacity }

export interface TimelinePhase { key: PhaseKey; title: string; tasks: string[]; startWeek: number; endWeek: number; startDate: Date; endDate: Date }

export type TimelineResult = Invalid | { kind: "ok"; phases: TimelinePhase[]; launchDate: Date; totalWeeks: number };

export function buildLaunchTimeline(input: TimelineInput): TimelineResult {
  const start = new Date(`${input.startDate}T00:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startDate) || Number.isNaN(start.getTime())) return { kind: "invalid", message: "Pick a valid start date." };
  if (!STAGE_PLAN[input.stage] || !CAPACITY_FACTOR[input.capacity]) return { kind: "invalid", message: "Choose your stage and team." };

  const phases: TimelinePhase[] = [];
  let week = 0;
  let launchDate = start;
  for (const key of PHASE_ORDER) {
    const def = PHASES[key];
    const stageFactor = STAGE_PLAN[input.stage][key] ?? 1;
    if (stageFactor === 0) continue;
    const weeks = Math.max(1, Math.ceil(def.weeks * stageFactor * (def.scales ? CAPACITY_FACTOR[input.capacity] : 1)));
    const startDate = addWeeks(start, week);
    const endDate = addWeeks(start, week + weeks);
    endDate.setDate(endDate.getDate() - 1);
    if (key === "launch") launchDate = startDate;
    phases.push({ key, title: def.title, tasks: def.tasks, startWeek: week + 1, endWeek: week + weeks, startDate, endDate });
    week += weeks;
  }
  return { kind: "ok", phases, launchDate, totalWeeks: week };
}
