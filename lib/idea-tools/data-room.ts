// What Indian seed investors usually ask for in diligence, and what's still missing.
// A checklist, not legal advice: a lawyer or CS should confirm what applies to your company.
import type { DataRoomStatus, RoundStage } from "./raise-workspace.ts";

export type { RoundStage };

export type DataRoomArea = "company" | "ownership" | "team" | "money" | "business" | "pitch";

export const AREA_TITLES: Record<DataRoomArea, string> = {
  company: "Company and compliance",
  ownership: "Ownership and past rounds",
  team: "Team and IP",
  money: "Financials",
  business: "Customers and traction",
  pitch: "The pitch",
};

export interface DataRoomItem {
  id: string;
  area: DataRoomArea;
  title: string;
  why: string;
  from: RoundStage; // "pre_seed" items are asked for at every stage; "seed" items from seed onwards
  optional?: boolean; // depends on the company: mark "not needed" if it doesn't apply
}

export const DATA_ROOM_ITEMS: readonly DataRoomItem[] = [
  { id: "incorporation", area: "company", from: "pre_seed", title: "Certificate of incorporation, MoA and AoA", why: "Proves the company exists and shows what the articles allow, including share transfer rules." },
  { id: "registrations", area: "company", from: "pre_seed", title: "PAN, TAN and GST registration", why: "Basic registrations investors check before money moves." },
  { id: "dpiit", area: "company", from: "pre_seed", optional: true, title: "DPIIT recognition certificate", why: "Needed for Startup India benefits. Investors ask if you have it." },
  { id: "roc-filings", area: "company", from: "seed", title: "MCA annual filings (AOC-4, MGT-7) and statutory registers", why: "Shows the company is up to date with the Registrar of Companies." },
  { id: "board-minutes", area: "company", from: "seed", title: "Board and shareholder resolutions", why: "Every past share allotment and major decision should be on record." },
  { id: "cap-table", area: "ownership", from: "pre_seed", title: "Fully diluted cap table", why: "Who owns what, including the ESOP pool and anything that will convert." },
  { id: "founders-agreement", area: "ownership", from: "pre_seed", title: "Founders' agreement with vesting", why: "Shows what happens if a co-founder leaves. Unvested founder equity is a common red flag." },
  { id: "past-rounds", area: "ownership", from: "pre_seed", optional: true, title: "Past round documents (SHA, SSA, iSAFE, CCD or notes)", why: "Earlier investors' rights carry into this round." },
  { id: "valuation-report", area: "ownership", from: "seed", title: "Valuation report from a registered valuer", why: "Usually needed when shares are issued on a preferential basis, and for pricing if any investor is a non-resident." },
  { id: "fema", area: "ownership", from: "seed", optional: true, title: "FEMA filings for foreign investment (e.g. FC-GPR)", why: "Only if non-residents already hold shares. Missed filings slow down a round." },
  { id: "esop", area: "ownership", from: "seed", optional: true, title: "ESOP plan and grant letters", why: "Investors check the pool size and who has been promised what." },
  { id: "founder-bios", area: "team", from: "pre_seed", title: "Founder and key team profiles", why: "Why this team can build this. Keep it to a page." },
  { id: "ip-assignment", area: "team", from: "pre_seed", title: "IP assignment from founders, employees and contractors", why: "The company, not individuals, must own the code, designs and brand." },
  { id: "employment", area: "team", from: "seed", title: "Employment and consultant agreements", why: "Confidentiality, IP and notice terms for everyone on the team." },
  { id: "trademark", area: "team", from: "seed", optional: true, title: "Trademark applications for your name and logo", why: "Shows the brand you're building is yours to keep." },
  { id: "bank-statements", area: "money", from: "pre_seed", title: "Bank statements for the last 12 months", why: "The simplest proof of revenue and spend." },
  { id: "mis", area: "money", from: "pre_seed", title: "Monthly P&L and burn (MIS)", why: "Revenue, costs and burn by month, matching the bank." },
  { id: "model", area: "money", from: "pre_seed", title: "Financial model and use of funds", why: "How long the money lasts and what it buys. The raise model tool gives you a start." },
  { id: "audited", area: "money", from: "seed", title: "Audited financials and tax filings (ITR, GST, TDS returns)", why: "Statutory audit is required for every company. Investors check it matches your MIS." },
  { id: "metrics", area: "business", from: "pre_seed", title: "Key metrics, defined the same way every month", why: "Users, revenue, retention, CAC. Say how each one is counted." },
  { id: "contracts", area: "business", from: "seed", optional: true, title: "Top customer, vendor and partner contracts", why: "Investors check for unusual terms, exclusivity and change-of-control clauses." },
  { id: "references", area: "business", from: "seed", title: "Customers who agree to take a reference call", why: "Ask first. Never share a customer's contact without their permission." },
  { id: "deck", area: "pitch", from: "pre_seed", title: "Pitch deck (short version and a send-ahead version)", why: "A version to present and one that reads on its own." },
  { id: "plan", area: "pitch", from: "pre_seed", title: "Business plan or investment memo", why: "The longer story behind the deck, with the numbers." },
];

export interface DataRoomSummary {
  applicable: DataRoomItem[]; // items for this stage, minus those marked "not needed"
  readyCount: number;
  inProgressCount: number;
  missing: DataRoomItem[]; // applicable items not yet ready, items every company needs first
  percentReady: number; // 0–100
}

export function itemsForStage(stage: RoundStage): DataRoomItem[] {
  return DATA_ROOM_ITEMS.filter((item) => stage === "seed" || item.from === "pre_seed");
}

export function summariseDataRoom(stage: RoundStage, statuses: Readonly<Record<string, DataRoomStatus>>): DataRoomSummary {
  const statusOf = (item: DataRoomItem): DataRoomStatus => statuses[item.id] ?? "missing";
  const applicable = itemsForStage(stage).filter((item) => statusOf(item) !== "not_needed");
  const readyCount = applicable.filter((item) => statusOf(item) === "ready").length;
  const inProgressCount = applicable.filter((item) => statusOf(item) === "in_progress").length;
  return {
    applicable,
    readyCount,
    inProgressCount,
    missing: applicable.filter((item) => statusOf(item) !== "ready").sort((a, b) => Number(Boolean(a.optional)) - Number(Boolean(b.optional))),
    percentReady: applicable.length === 0 ? 100 : Math.round((readyCount / applicable.length) * 100),
  };
}
