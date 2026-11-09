// Turns the three Conquest export layouts ('24, '25, '26) into one clean startup record.
// Only the fields Premium members may see are extracted. Emails, phones, gender, revenue,
// burn, valuation, pitch decks and demo links are never read into a record. Pure.
import type { Sheet } from "./xlsx.ts";

export type Stage = "ideation" | "pre_mvp" | "mvp" | "beta" | "revenue" | "growth" | "expansion";

export interface Founder { name: string; linkedinUrl: string | null }

export interface StartupRecord {
  name: string;
  nameKey: string;
  websiteUrl: string | null;
  city: string | null;
  sector: string | null;
  businessModel: string | null;
  stage: Stage | null;
  teamSize: string | null;
  fundingStatus: string | null;
  description: string | null;
  problem: string | null;
  targetCustomer: string | null;
  usps: string | null;
  founders: Founder[];
  editions: string[];
  year: number;
}

const MAX_TEXT = 1500;
const BAD_VALUES = /^(#name\?|#n\/a|#value!|#ref!|na|n\/a|nil|none|null|-|no|yes|0)$/i;

// Founders sometimes typed contact details into free-text answers. They're removed on import,
// because contact details are outside what the directory may show.
const EMAIL_IN_TEXT = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_IN_TEXT = /(?:\+?91[\s-]?)?(?<![\d,.])[6-9]\d{4}[\s-]?\d{5}(?!\d)/g;

export function redactContacts(t: string): string {
  return t.replace(EMAIL_IN_TEXT, "[email removed]").replace(PHONE_IN_TEXT, "[phone removed]");
}

export function cleanText(v: string | undefined, max = MAX_TEXT): string | null {
  if (!v) return null;
  const t = redactContacts(v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim());
  if (!t || BAD_VALUES.test(t) || /^#\w+[?!]?$/.test(t)) return null;
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

export function nameKey(name: string): string {
  return name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/\b(pvt|private|ltd|limited|llp|inc|technologies|technology|tech|solutions|labs)\b\.?/g, "")
    .replace(/[^a-z0-9]/g, "");
}

export function slugify(name: string): string {
  return name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) || "startup";
}

const CITY_ALIASES: Record<string, string> = {
  bangalore: "Bengaluru", bengaluru: "Bengaluru", banglore: "Bengaluru", gurgaon: "Gurugram", gurugram: "Gurugram",
  "new delhi": "Delhi", delhi: "Delhi", "delhi ncr": "Delhi NCR", bombay: "Mumbai", "navi mumbai": "Navi Mumbai",
  madras: "Chennai", calcutta: "Kolkata", noida: "Noida", "greater noida": "Greater Noida",
};

export function normalizeCity(v: string | undefined): string | null {
  const t = cleanText(v, 80);
  if (!t) return null;
  const first = t.split(/[,/|]/)[0].trim();
  const key = first.toLowerCase().replace(/\s+/g, " ");
  return CITY_ALIASES[key] ?? first.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

/** Undoes Excel turning "1-10" into a date (45301 / "10-1") and "11-50" into "Nov-50". */
export function normalizeTeamSize(v: string | undefined): string | null {
  const t = (v ?? "").trim().toLowerCase().replace(/\s*members?\s*/, "");
  if (!t) return null;
  if (t === "45301" || t === "45301.0" || t === "10-1" || t === "jan-10") return "1-10";
  if (t === "nov-50") return "11-50";
  if (/^\d+\s*-\s*\d+$/.test(t)) return t.replace(/\s+/g, "");
  if (/^\d+\+$/.test(t)) return t;
  return null;
}

const STAGES: [RegExp, Stage][] = [
  [/^idea/i, "ideation"], [/^pre[- ]?mvp/i, "pre_mvp"], [/^mvp/i, "mvp"], [/^beta/i, "beta"],
  [/^revenue/i, "revenue"], [/^growth/i, "growth"], [/^expansion/i, "expansion"],
];
export function normalizeStage(v: string | undefined): Stage | null {
  const t = (v ?? "").trim();
  return STAGES.find(([re]) => re.test(t))?.[1] ?? null;
}

/** '24 stores form values like {'label': 'AI', 'value': 'AI'}, sometimes several. */
export function parseLabels(v: string | undefined): string[] {
  if (!v) return [];
  const labels = [...v.matchAll(/'label':\s*'([^']+)'/g)].map((m) => m[1].trim());
  return labels.length ? labels : v.split(",").map((s) => s.trim()).filter(Boolean);
}

export function normalizeModel(v: string | undefined): string | null {
  const parts = [...new Set(parseLabels(v).map((s) => s.toUpperCase().replace(/\s+/g, "")).filter((s) => /^[BCDG]2[BCDG](2[BCDG])?$|^OTHER$/.test(s)))];
  return parts.length ? parts.slice(0, 3).join(", ") : null;
}

export function normalizeFunding(v: string | undefined): string | null {
  const t = cleanText(v, 60);
  if (!t) return null;
  if (/^yes, but/i.test(t) || /^bootstrap|^self/i.test(t)) return "Bootstrapped";
  if (/other \(please/i.test(t)) return null;
  return t.replace(/\s+/g, " ");
}

export function safeWebsite(v: string | undefined): string | null {
  const t = (v ?? "").trim();
  if (!t || /\s/.test(t)) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    if (!/^https?:$/.test(u.protocol) || u.username || !u.hostname.includes(".")) return null;
    if (/(^|\.)(drive|docs)\.google\.com$/.test(u.hostname)) return null; // private files, not websites
    return u.toString().slice(0, 400);
  } catch {
    return null;
  }
}

export function safeLinkedIn(v: string | undefined): string | null {
  const url = safeWebsite(v);
  return url && /(^|\.)linkedin\.com$/i.test(new URL(url).hostname) ? url.replace(/^http:/, "https:") : null;
}

// ------------------------------------------------------------- layouts

type Getter = (...names: string[]) => string;

function founders(pairs: [string, string][]): Founder[] {
  return pairs
    .map(([n, l]) => ({ name: cleanText(n, 120), linkedinUrl: safeLinkedIn(l) }))
    .filter((f): f is Founder => Boolean(f.name))
    .slice(0, 3);
}

function build(year: number, get: Getter, founderPairs: [string, string][], f: { desc: string[]; problem: string[]; target: string[]; sector: string[]; model: string[]; stage: string[]; team: string[]; city: string[]; funding: string[]; website: string[] }): StartupRecord | null {
  const name = cleanText(get("Startup Name", "Name"), 200);
  const description = cleanText(get(...f.desc));
  if (!name || !description) return null; // incomplete registration
  return {
    name, nameKey: nameKey(name), websiteUrl: safeWebsite(get(...f.website)), city: normalizeCity(get(...f.city)),
    sector: cleanText(parseLabels(get(...f.sector))[0], 80), businessModel: normalizeModel(get(...f.model)), stage: normalizeStage(get(...f.stage)),
    teamSize: normalizeTeamSize(get(...f.team)), fundingStatus: normalizeFunding(get(...f.funding)), description,
    problem: cleanText(get(...f.problem)), targetCustomer: cleanText(get(...f.target)), usps: cleanText(get("USPs")),
    founders: founders(founderPairs), editions: [], year,
  };
}

export type Layout = "conquest24" | "conquest25" | "conquest26";

/** Finds the header row and layout of a sheet, or null when it isn't a startup list. */
export function detectLayout(sheet: Sheet): { layout: Layout; headerRow: number } | null {
  for (let i = 0; i < Math.min(3, sheet.rows.length); i++) {
    const h = sheet.rows[i].map((c) => c.toLowerCase());
    if (h.includes("startup_does") || h.includes("startup name") && h.includes("websiteurl")) return { layout: "conquest24", headerRow: i };
    if (h.includes("startup name") && h.includes("solution") && h.includes("industry")) return { layout: "conquest25", headerRow: i };
    if (h.includes("startup name") && h.includes("problem solution")) return { layout: "conquest26", headerRow: i };
    if (h.includes("name") && h.includes("websiteurl")) return { layout: "conquest24", headerRow: i };
  }
  return null;
}

const YEAR: Record<Layout, number> = { conquest24: 2024, conquest25: 2025, conquest26: 2026 };

export function recordsFromSheet(sheet: Sheet): { records: StartupRecord[]; skipped: number; layout: Layout | null } {
  const found = detectLayout(sheet);
  if (!found) return { records: [], skipped: 0, layout: null };
  const header = sheet.rows[found.headerRow];
  const records: StartupRecord[] = [];
  let skipped = 0;
  for (const row of sheet.rows.slice(found.headerRow + 1)) {
    if (!row.some(Boolean)) continue;
    // Duplicate header names ('25 has several "LinkedIn" columns), so founders are read by position.
    const at = (i: number) => (i >= 0 ? row[i] ?? "" : "");
    const get: Getter = (...names) => {
      for (const n of names) {
        const i = header.findIndex((h) => h.trim().toLowerCase() === n.toLowerCase());
        if (i >= 0 && row[i]) return row[i];
      }
      return "";
    };
    const pos = (label: string, from = 0) => header.findIndex((h, i) => i >= from && h.trim().toLowerCase() === label.toLowerCase());
    let rec: StartupRecord | null = null;
    if (found.layout === "conquest24") {
      rec = build(2024, get, [[get("foundersName"), get("linkedInUrl")], [get("namecof1"), get("linkedincof1")], [get("namecof2"), get("linkedincof2")]], {
        desc: ["startup_does"], problem: ["problems"], target: ["target_audience"], sector: ["Vertical"], model: ["Businessmodel"], stage: ["Current_Stage"],
        team: ["teamSize"], city: ["city"], funding: ["fundstage"], website: ["websiteUrl"],
      });
    } else if (found.layout === "conquest25") {
      const f1 = pos("Founder 1"), f2 = pos("Founder 2"), f3 = pos("Founder 3");
      rec = build(2025, get, [[at(f1), at(f1 + 1)], [at(f2), at(f2 + 1)], [at(f3), at(f3 + 1)]], {
        desc: ["Solution", "General"], problem: ["Problem Statement"], target: ["Ideal Customer Profile & Acquisition Strategy", "Ideal Customer Profile & Acq"], sector: ["Industry"],
        model: ["Business Model"], stage: ["Stage"], team: ["Team Size"], city: ["City"], funding: ["Funding Stage", "Are you Bootstrapped?"], website: ["Website"],
      });
      if (rec && !rec.targetCustomer) rec.targetCustomer = cleanText(row[header.findIndex((h) => /^ideal customer/i.test(h))]);
    } else {
      rec = build(2026, get, [1, 2, 3].map((n) => [get(`Founder ${n}- Name`, `Founder ${n} Name`), get(`Founder ${n}- Linkedin`, `Founder ${n} Linkedin`)] as [string, string]), {
        desc: ["Problem Solution"], problem: ["Problem Statement"], target: ["Ideal customer + Acquisition strategy"], sector: ["Sector"], model: ["Business Model"],
        stage: ["Stage"], team: ["Team Size"], city: ["Location"], funding: ["Funding Status"], website: ["Website"],
      });
      if (rec && !rec.targetCustomer) rec.targetCustomer = cleanText(row[header.findIndex((h) => /^ideal customer/i.test(h))]);
    }
    if (rec) records.push(rec);
    else skipped++;
  }
  return { records, skipped, layout: found.layout };
}

/** Sheet names like "Top 100" or "The Cohort" become tags; the full lists don't. */
export function editionTag(year: number, sheetName: string): string | null {
  const s = sheetName.trim();
  if (/all (startups|registrations)/i.test(s)) return null;
  return `Conquest '${String(year).slice(2)} · ${s.replace(/^the /i, "").replace(/\bcohort\b/i, "Cohort")}`;
}

const filled = <T,>(a: T | null, b: T | null) => (b === null || b === "" ? a : b);

/** Combines records for the same startup: newer years win field by field, tags and founders are merged. */
export function mergeRecords(records: StartupRecord[]): StartupRecord[] {
  const byKey = new Map<string, StartupRecord>();
  for (const r of [...records].sort((a, b) => a.year - b.year)) {
    if (!r.nameKey) continue;
    const prev = byKey.get(r.nameKey);
    if (!prev) { byKey.set(r.nameKey, { ...r, editions: [...r.editions], founders: [...r.founders] }); continue; }
    byKey.set(r.nameKey, {
      ...prev,
      name: r.year >= prev.year ? r.name : prev.name,
      websiteUrl: filled(prev.websiteUrl, r.websiteUrl), city: filled(prev.city, r.city), sector: filled(prev.sector, r.sector),
      businessModel: filled(prev.businessModel, r.businessModel), stage: filled(prev.stage, r.stage), teamSize: filled(prev.teamSize, r.teamSize),
      fundingStatus: filled(prev.fundingStatus, r.fundingStatus), description: filled(prev.description, r.description), problem: filled(prev.problem, r.problem),
      targetCustomer: filled(prev.targetCustomer, r.targetCustomer), usps: filled(prev.usps, r.usps),
      founders: r.founders.length ? r.founders : prev.founders,
      editions: [...new Set([...prev.editions, ...r.editions])],
      year: Math.max(prev.year, r.year),
    });
  }
  return [...byKey.values()];
}

export function recordsFromWorkbook(sheets: Sheet[]): { records: StartupRecord[]; rowsRead: number; skipped: number; layout: Layout | null } {
  const all: StartupRecord[] = [];
  let skipped = 0;
  let rowsRead = 0;
  let layout: Layout | null = null;
  for (const sheet of sheets) {
    const r = recordsFromSheet(sheet);
    if (!r.layout) continue;
    layout = r.layout;
    const tag = editionTag(YEAR[r.layout], sheet.name);
    for (const rec of r.records) rec.editions = [`Conquest '${String(rec.year).slice(2)}`, ...(tag ? [tag] : [])];
    all.push(...r.records);
    skipped += r.skipped;
    rowsRead += r.records.length + r.skipped;
  }
  return { records: mergeRecords(all), rowsRead, skipped, layout };
}
