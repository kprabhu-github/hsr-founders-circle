// The idea-stage calculators shown at /resources/tools/[slug]. Order here is display order.

export type IdeaToolSlug =
  | "idea-score" | "problem-solution-fit" | "market-size" | "risk-check"
  | "unit-economics" | "revenue-projection" | "mvp-cost" | "launch-timeline"
  | "idea-validator" | "competition-analyzer" | "audience-finder" | "reddit-problem-finder"
  | "raise-model" | "dilution" | "data-room"
  | "investor-fit" | "business-plan" | "pitch-deck" | "pitch-coach" | "term-explainer" | "investor-update";

export interface IdeaToolMeta {
  slug: IdeaToolSlug;
  title: string;
  short: string; // card text on the tools index
  intro: string; // under the heading on the tool page
  group: "Test the idea" | "Research the market" | "Do the numbers" | "Plan the build" | "Prepare the raise";
  needs?: "ai" | "reddit"; // runs on the server and needs sign-in
}

export const IDEA_TOOLS: IdeaToolMeta[] = [
  { slug: "idea-score", group: "Test the idea", title: "Idea scorecard", short: "Rate your idea on eight factors and see where it's weakest.", intro: "Rate your idea honestly on eight factors. The score weights pain and willingness to pay most, because those decide whether anyone buys." },
  { slug: "problem-solution-fit", group: "Test the idea", title: "Problem–solution fit check", short: "Score the evidence you have, not how good the idea sounds.", intro: "Six questions about what you've actually learned from customers. It tells you which stage you're at and what to prove next." },
  { slug: "risk-check", group: "Test the idea", title: "Startup risk check", short: "Fifteen quick statements across market, product, money, team and compliance.", intro: "Answer fifteen statements about your startup. You'll see which areas carry the most risk and the first things to do about it." },
  { slug: "idea-validator", group: "Research the market", needs: "ai", title: "AI idea validator", short: "An honest AI read on demand, competition, build effort and revenue, plus a first experiment.", intro: "Describe your idea and get a candid AI assessment: scores on four factors, the risks that matter, the assumptions to test first and a two-week experiment." },
  { slug: "competition-analyzer", group: "Research the market", needs: "ai", title: "Competition analyzer", short: "Map direct rivals, indirect ones and today's workarounds, and find the gaps.", intro: "See who and what you're really up against, including spreadsheets and WhatsApp groups, where each falls short, and how you might position against them." },
  { slug: "audience-finder", group: "Research the market", needs: "ai", title: "Target audience finder", short: "Pin down your first customer segment, where to find them and what to ask.", intro: "Find a first customer segment narrow enough to reach by hand: who they are, what triggers the need, where they gather and the questions to ask them." },
  { slug: "reddit-problem-finder", group: "Research the market", needs: "reddit", title: "Reddit problem finder", short: "Search Reddit for people describing a problem, ranked by how much it hurts.", intro: "Search Reddit for a niche or problem. Threads are ranked by signs of real pain, such as people asking for a tool or saying they'd pay, with a link to each one." },
  { slug: "market-size", group: "Do the numbers", title: "Market size calculator", short: "Work out total, reachable and winnable market from the bottom up.", intro: "Size your market from customers and price rather than a headline report. Investors trust a bottom-up number you can explain." },
  { slug: "unit-economics", group: "Do the numbers", title: "Unit economics calculator", short: "Margin, break-even, CAC payback and lifetime value in one place.", intro: "Check whether each customer makes you money, how many you need to break even, and how long it takes to earn back what you spent to win them." },
  { slug: "revenue-projection", group: "Do the numbers", title: "Revenue projection", short: "Project monthly revenue under cautious, expected and strong scenarios.", intro: "Turn your growth, churn and price assumptions into a month-by-month revenue projection, with a cautious and a strong case alongside." },
  { slug: "mvp-cost", group: "Plan the build", title: "MVP cost estimator", short: "Rough weeks and rupees to build a first version.", intro: "Pick what you're building and the features it needs. You'll get a rough range of build weeks and cost, with every assumption shown." },
  { slug: "launch-timeline", group: "Plan the build", title: "Launch timeline planner", short: "A dated, week-by-week plan from where you are to launch.", intro: "Tell us where you are and how much time you have. You'll get a dated plan from validation to launch week, with what to do in each phase." },
  { slug: "raise-model", group: "Prepare the raise", title: "Raise and runway model", short: "36 months of burn, runway and break-even, with and without the round.", intro: "Model the next three years month by month: when cash runs out, when you break even, and how far the round really takes you. Start here: the other raise tools use these numbers." },
  { slug: "dilution", group: "Prepare the raise", title: "Round dilution calculator", short: "Who owns what after the round, with the ESOP top-up and SAFEs or iSAFEs converting.", intro: "See how much of the company you keep after a priced round, what the option-pool top-up really costs, and how SAFEs, iSAFEs or notes convert. The raise amount carries over from the runway model." },
  { slug: "investor-fit", group: "Prepare the raise", title: "Investor-fit brief", short: "Which kinds of investor back a round like yours, and a brief to ask the Circle for help.", intro: "Tell us your stage and round size. You'll see which kinds of investor usually fit, the instrument and timeline to expect, and a short brief to paste into a readiness request. No contact lists: introductions happen only when both sides agree." },
  { slug: "business-plan", group: "Prepare the raise", needs: "ai", title: "Business plan writer", short: "A nine-section plan from your company story and your own numbers, with gaps flagged.", intro: "Describe the company once and get a nine-section business plan built on your runway numbers. Anything the AI can't support from what you gave it is marked for you to fill in, and numbers that don't add up are flagged." },
  { slug: "pitch-deck", group: "Prepare the raise", needs: "ai", title: "Pitch deck drafter", short: "Ten slides of headline, bullets and speaker notes, ready to print or save as a PDF.", intro: "Turn your company story and numbers into a ten-slide seed deck: a headline that makes each slide's point, a few bullets and what to say. Print it or save it as a PDF, then make it yours." },
  { slug: "pitch-coach", group: "Prepare the raise", needs: "ai", title: "Pitch coach", short: "The hard questions this investor will ask about your company, and what a strong answer covers.", intro: "Get the twelve to fifteen questions an angel, seed fund or accelerator is most likely to ask you, why they ask, what a strong answer covers and what to avoid saying." },
  { slug: "data-room", group: "Prepare the raise", title: "Data room checklist", short: "What Indian seed investors ask for in diligence, and what you're still missing.", intro: "Work through what investors usually ask for, from the cap table and founders' agreement to MCA filings and IP assignments. Mark each item and see what to gather next." },
  { slug: "term-explainer", group: "Prepare the raise", needs: "ai", title: "Term sheet explainer", short: "Paste a term sheet, SAFE or iSAFE and read it clause by clause in plain English.", intro: "Paste the text of a term sheet, SAFE, iSAFE or note. You'll get the key numbers, each clause in plain English rated standard, worth understanding or worth negotiating, and questions for your lawyer. Not legal advice." },
  { slug: "investor-update", group: "Prepare the raise", needs: "ai", title: "Investor update writer", short: "Turn rough monthly notes into a short, honest update investors will read.", intro: "Jot down the month's highlights, numbers, problems and asks. You'll get a skimmable update email to send yourself, to investors and to the ones who said \"not yet\"." },
];

export function getIdeaTool(slug: string): IdeaToolMeta | undefined {
  return IDEA_TOOLS.find((t) => t.slug === slug);
}
