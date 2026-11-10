// The Founder Journey: the stages most startups go through, and a short checklist for each.
// Founders pick their own stage; nothing here scores or verifies anyone, and it's fine to skip
// or go back. Company setup often runs alongside other stages.
//
// Every checklist link points at content that already exists on this site, or at an official
// page already verified in lib/government-support.ts. lib/journey/stages.test.ts fails if a
// link stops resolving. Anything touching law or tax says to confirm with a professional.
//
// DRAFT COPY written by the site team on JOURNEY_LAST_REVIEWED. Leadership review is pending
// (see PENDING.md); update the date when it's reviewed.
//
// Not the same as lib/funding/types.ts `Stage`, which is a funding round (pre-seed, seed…).

import type { IdeaToolSlug } from "../idea-tools/registry.ts";

export const JOURNEY_LAST_REVIEWED = "11 November 2026";

export const JOURNEY_STAGE_SLUGS = ["idea", "validation", "setup", "first-customers", "team", "fundraising", "scaling"] as const;
export type JourneyStageSlug = (typeof JOURNEY_STAGE_SLUGS)[number];

/** Where a checklist item points. Resolved to a label and URL by lib/journey/links.ts. */
export type JourneyLink =
  | { kind: "tool"; slug: IdeaToolSlug }
  | { kind: "template"; slug: string }
  /** A page on this site. The path before any "#" must be a public page (checked by the tests). */
  | { kind: "page"; href: string; label: string }
  /** One of the official links in lib/government-support.ts DPIIT_LINKS. */
  | { kind: "dpiit"; key: "eligibility" | "apply" | "validate" | "updates"; label: string };

export interface JourneyItem {
  /** Unique across all stages; stored against members in Phase 2, so never rename one. */
  id: string;
  title: string;
  /** One line on why it matters. */
  why: string;
  links: JourneyLink[];
}

/** Recurring formats from lib/content.ts `programs` that suit this stage. Launched ones only. */
export type ProgramSlug = "circle-breakfast" | "founder-hot-seat" | "founders-after-hours";

export interface JourneyStage {
  slug: JourneyStageSlug;
  /** Short name, e.g. "Testing with customers". */
  label: string;
  /** One sentence for cards and the meta description. */
  summary: string;
  /** "You're here if…" */
  hereIf: string;
  /** Questions worth answering before moving on. */
  questions: string[];
  checklist: JourneyItem[];
  programs: ProgramSlug[];
}

const MENTOR: JourneyLink = { kind: "page", href: "/mentorship/get-a-mentor", label: "Get a mentor" };
const CIRCLE_CONNECT: JourneyLink = { kind: "page", href: "/programs/circle-connect", label: "Circle Connect" };

export const JOURNEY_STAGES: readonly JourneyStage[] = [
  {
    slug: "idea",
    label: "Exploring an idea",
    summary: "Turn a problem you've noticed into something you can test with real people.",
    hereIf: "You have a problem in mind but haven't spoken to many people who have it.",
    questions: [
      "Who has this problem, and how often does it hurt?",
      "What do they do about it today?",
      "Would they pay to make it go away?",
    ],
    checklist: [
      { id: "idea-problem-sentence", title: "Write the problem in one sentence", why: "Say who has it and what it costs them. If you can't, nobody else can repeat it for you.", links: [{ kind: "tool", slug: "idea-score" }] },
      { id: "idea-ten-conversations", title: "Talk to 10 people who have the problem", why: "Listen for what they already do about it. Ask about the past, not about your idea.", links: [{ kind: "template", slug: "customer-interview" }, { kind: "tool", slug: "audience-finder" }] },
      { id: "idea-current-alternatives", title: "Find out what they use today", why: "Your real competitor is often a spreadsheet, a WhatsApp group or doing nothing.", links: [{ kind: "tool", slug: "competition-analyzer" }, { kind: "tool", slug: "reddit-problem-finder" }] },
      { id: "idea-market-size", title: "Size the market from the bottom up", why: "Customers you can reach times what they'd pay is a number you can defend.", links: [{ kind: "tool", slug: "market-size" }] },
      { id: "idea-risks", title: "Name your biggest risks", why: "Knowing what could kill the idea tells you what to test first.", links: [{ kind: "tool", slug: "risk-check" }] },
    ],
    programs: ["circle-breakfast", "founder-hot-seat"],
  },
  {
    slug: "validation",
    label: "Testing with customers",
    summary: "Find evidence that people want this, before you spend months building it.",
    hereIf: "You're running interviews, a pilot or a first version to see whether people want it.",
    questions: [
      "What's the smallest thing that would prove people want this?",
      "Has anyone paid, pre-ordered or signed something?",
      "Does each customer make you money, or will they?",
    ],
    checklist: [
      { id: "validation-evidence-score", title: "Score your evidence, not your enthusiasm", why: "Count what customers did, not what they said they'd do.", links: [{ kind: "tool", slug: "problem-solution-fit" }] },
      { id: "validation-smallest-test", title: "Plan the smallest version that proves the point", why: "A landing page, a manual service or a pilot can show demand before you build the real thing.", links: [{ kind: "tool", slug: "mvp-cost" }, { kind: "tool", slug: "launch-timeline" }] },
      { id: "validation-ask-commitment", title: "Ask for money or a firm commitment", why: "A paid pilot, pre-order or letter of intent tells you far more than \"I'd use it\".", links: [] },
      { id: "validation-unit-economics", title: "Check the numbers work per customer", why: "A rough margin and payback period now saves a painful surprise later.", links: [{ kind: "tool", slug: "unit-economics" }] },
      { id: "validation-second-opinion", title: "Get a second opinion from someone who's done it", why: "A founder a step ahead will spot what you can't see from inside.", links: [MENTOR] },
    ],
    programs: ["founder-hot-seat", "circle-breakfast"],
  },
  {
    slug: "setup",
    label: "Setting up the company",
    summary: "Choose a structure, put founder terms in writing and find the support you're eligible for.",
    hereIf: "You're choosing a structure, incorporating, opening a bank account or registering for GST or DPIIT.",
    questions: [
      "Will you raise equity from investors?",
      "Is everything between the founders written down?",
      "Which government schemes could you apply for?",
    ],
    checklist: [
      { id: "setup-company-type", title: "Choose your company structure", why: "It decides whether you can raise equity and offer ESOPs. Confirm with a CA or company secretary before you register.", links: [{ kind: "page", href: "/resources/tools#company-type", label: "Company type finder" }] },
      { id: "setup-founder-terms", title: "Agree the founder terms in writing", why: "Equity, roles, vesting and what happens if someone leaves are easier to settle now than later. Have a lawyer draft anything you sign.", links: [{ kind: "template", slug: "cofounder-checklist" }] },
      { id: "setup-dpiit", title: "Check DPIIT startup recognition", why: "Recognition is the gateway to most central government startup benefits.", links: [{ kind: "page", href: "/resources/tools#dpiit", label: "DPIIT eligibility check" }, { kind: "dpiit", key: "apply", label: "Apply on Startup India" }] },
      { id: "setup-government-support", title: "See which government support fits you", why: "Seed funds, credit guarantees and Karnataka programmes each have their own rules.", links: [{ kind: "page", href: "/resources/government-support#funding-heading", label: "Funding schemes" }, { kind: "page", href: "/resources/government-support#karnataka-heading", label: "Karnataka support" }] },
      { id: "setup-compliance-basics", title: "Set up compliance with a professional", why: "Bank account, GST where it applies and annual filings. A CA or company secretary can tell you what applies to you.", links: [] },
    ],
    programs: ["circle-breakfast"],
  },
  {
    slug: "first-customers",
    label: "Winning first customers",
    summary: "Turn early interest into paying customers, and find a way to do it again.",
    hereIf: "You're turning interest into paying customers and trying to make sales repeatable.",
    questions: [
      "Where did your first customers come from?",
      "Could someone else follow your sales process?",
      "How many months of runway do you have?",
    ],
    checklist: [
      { id: "first-customers-segment", title: "Pick one customer segment to win first", why: "A segment narrow enough to reach by hand beats a big one you can't reach at all.", links: [{ kind: "tool", slug: "audience-finder" }] },
      { id: "first-customers-conversations", title: "Get more customer conversations", why: "Introductions from founders who sell to the same buyers save months.", links: [CIRCLE_CONNECT] },
      { id: "first-customers-sales-steps", title: "Write down how you sell, step by step", why: "Repeatable means someone else could follow it without you in the room.", links: [] },
      { id: "first-customers-revenue", title: "Track revenue and churn every month", why: "Trends show up in monthly numbers long before they show up in the bank.", links: [{ kind: "tool", slug: "revenue-projection" }] },
      { id: "first-customers-runway", title: "Know your runway", why: "How many months until the money runs out decides how much risk you can take.", links: [{ kind: "page", href: "/resources/tools#runway", label: "Runway calculator" }] },
    ],
    programs: ["founder-hot-seat", "circle-breakfast"],
  },
  {
    slug: "team",
    label: "Building the team",
    summary: "Find the people you need, and hire them on purpose rather than in a hurry.",
    hereIf: "You're looking for a co-founder, making first hires or planning ESOPs.",
    questions: [
      "What do you need someone else to own?",
      "What does a great hire for this role look like?",
      "How much of the company is set aside for employees?",
    ],
    checklist: [
      { id: "team-cofounder-roles", title: "Settle co-founder roles and equity", why: "Unclear roles between founders cause more trouble than most competitors do.", links: [{ kind: "template", slug: "cofounder-checklist" }] },
      { id: "team-scorecard", title: "Write a scorecard before you interview", why: "Decide what good looks like first, so you compare candidates against the role, not each other.", links: [{ kind: "template", slug: "hiring-scorecard" }] },
      { id: "team-option-pool", title: "Plan an option pool", why: "ESOPs need a private limited company. Investors usually expect a pool, so size it before you raise.", links: [{ kind: "tool", slug: "dilution" }] },
      { id: "team-hiring-mentor", title: "Talk to a founder who has hired before", why: "First hires shape the culture more than any values document.", links: [MENTOR] },
    ],
    programs: ["founder-hot-seat", "founders-after-hours"],
  },
  {
    slug: "fundraising",
    label: "Raising money",
    summary: "Work out how much you need, who fits and what they'll ask, before the first meeting.",
    hereIf: "You're preparing to raise, or raising, from angels, funds, grants or programmes.",
    questions: [
      "How much do you need, and how far will it take you?",
      "Which investors back companies like yours at your stage?",
      "Could you answer their hardest question today?",
    ],
    checklist: [
      { id: "fundraising-runway-model", title: "Model your runway and how much to raise", why: "The amount should come from what it takes to reach the next milestone, not from a round number.", links: [{ kind: "tool", slug: "raise-model" }] },
      { id: "fundraising-dilution", title: "Understand what you'll give away", why: "See ownership after the round, the option pool top-up and SAFEs converting.", links: [{ kind: "tool", slug: "dilution" }] },
      { id: "fundraising-investor-fit", title: "Find investors who fit your stage", why: "Pitching the wrong investors wastes the months you can least afford.", links: [{ kind: "tool", slug: "investor-fit" }, { kind: "page", href: "/resources/funding", label: "Funding directory" }] },
      { id: "fundraising-deck", title: "Draft your deck and practise the questions", why: "A clear story and confident answers matter more than design.", links: [{ kind: "template", slug: "pitch-outline" }, { kind: "tool", slug: "pitch-deck" }, { kind: "tool", slug: "pitch-coach" }] },
      { id: "fundraising-data-room", title: "Get your data room ready", why: "Diligence moves faster when the cap table, agreements and filings are already in one place.", links: [{ kind: "tool", slug: "data-room" }] },
      { id: "fundraising-feedback", title: "Get feedback before you pitch", why: "Founders who've raised can tell you what investors will push on.", links: [{ kind: "page", href: "/resources/investors", label: "Investor readiness" }] },
      { id: "fundraising-updates", title: "Start sending monthly updates", why: "Investors who've watched you make progress say yes faster.", links: [{ kind: "template", slug: "investor-update" }] },
    ],
    programs: ["founder-hot-seat", "circle-breakfast"],
  },
  {
    slug: "scaling",
    label: "Growing up",
    summary: "Build the systems and the team that let the company grow without you doing everything.",
    hereIf: "Revenue repeats, and the work is now about systems, managers and new markets.",
    questions: [
      "What still only works because you do it?",
      "Who is ready to manage others?",
      "Who could learn from what you've been through?",
    ],
    checklist: [
      { id: "scaling-scenarios", title: "Plan revenue under three scenarios", why: "A cautious, expected and strong case helps you decide when to hire and when to wait.", links: [{ kind: "tool", slug: "revenue-projection" }] },
      { id: "scaling-hand-over", title: "Write down what only you do, and hand it over", why: "Every task only you can do is a limit on how fast the company grows.", links: [] },
      { id: "scaling-hiring-system", title: "Hire with a scorecard, every time", why: "A shared bar keeps quality steady as more people interview.", links: [{ kind: "template", slug: "hiring-scorecard" }] },
      { id: "scaling-peers", title: "Find peers at the same stage", why: "Founders a little ahead of you have already met the problems you're about to meet.", links: [{ kind: "page", href: "/circles", label: "Founder Circles" }] },
      { id: "scaling-give-back", title: "Mentor a founder earlier in the journey", why: "What you learned the hard way can save someone else a year.", links: [{ kind: "page", href: "/mentorship/become-a-mentor", label: "Become a mentor" }] },
    ],
    programs: ["founders-after-hours", "circle-breakfast"],
  },
];

export function getJourneyStage(slug: string): JourneyStage | undefined {
  return JOURNEY_STAGES.find((s) => s.slug === slug);
}

/** All item ids, for validating stored progress. */
export const JOURNEY_ITEM_IDS: ReadonlySet<string> = new Set(JOURNEY_STAGES.flatMap((s) => s.checklist.map((i) => i.id)));
