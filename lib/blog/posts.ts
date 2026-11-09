// Founder blog posts. Add a real post only once its author has approved the final
// version, with `status: "published"`. Never invent quotes, people or outcomes.
//
// The `sample` posts below exist so the category and article layouts can be reviewed
// in preview mode. They are labelled on the page and are never shown in production.
import type { BlogPost } from "./types.ts";

const SAMPLE_AUTHOR = { name: "Sample author", role: "Placeholder until a real author is approved" };

export const POSTS: BlogPost[] = [
  {
    slug: "sample-first-ten-paying-customers",
    title: "Finding our first ten paying customers",
    summary: "A layout example for a field-notes story: what a founder tried, what worked, and what changed after the first real conversations.",
    category: "field-notes",
    author: SAMPLE_AUTHOR,
    publishedAt: "2026-11-01",
    tags: ["Sales", "Early customers"],
    status: "sample",
    body: [
      { type: "p", text: "This is sample text that shows how a field-notes story is laid out. A real story would open with the situation: what the company was, who it was for, and why the first customers mattered." },
      { type: "h2", id: "what-we-tried", text: "What we tried" },
      { type: "p", text: "Field notes describe the attempts in order, including the ones that didn't work. Readers learn the most from the specifics: who was contacted, what was said, and what happened next." },
      { type: "ul", items: ["The first approach and why it was chosen", "What the founder measured", "The moment the plan changed"] },
      { type: "h2", id: "what-changed", text: "What changed" },
      { type: "p", text: "A real story would explain the turning point here, in the founder's own words." },
      { type: "callout", title: "Try this", text: "Field notes end with one thing another founder could do this week." },
    ],
  },
  {
    slug: "sample-hiring-process-five-person-team",
    title: "A hiring process a five-person team can run",
    summary: "A layout example for a playbook: roles, interviews, ownership and reference checks, laid out step by step.",
    category: "playbooks",
    author: SAMPLE_AUTHOR,
    publishedAt: "2026-10-24",
    tags: ["Hiring", "Team"],
    status: "sample",
    body: [
      { type: "p", text: "This is sample text that shows how a playbook is laid out. A real playbook would start with the problem it solves and the size of team it suits." },
      { type: "h2", id: "the-steps", text: "The steps" },
      { type: "ol", items: ["Write down the outcome the hire owns in their first ninety days", "Agree who interviews for what, so nobody repeats questions", "Run a short paid task that mirrors the real work", "Check references with specific questions"] },
      { type: "h2", id: "what-to-watch", text: "What to watch for" },
      { type: "p", text: "A real playbook would share the mistakes the founder made the first time and how the process changed because of them." },
    ],
  },
  {
    slug: "sample-useful-founder-roundtable",
    title: "What makes a founder roundtable actually useful",
    summary: "A layout example for a lessons piece: what went wrong, what it cost, and what the founder would do differently.",
    category: "lessons",
    author: SAMPLE_AUTHOR,
    publishedAt: "2026-10-15",
    tags: ["Community", "Peer groups"],
    status: "sample",
    body: [
      { type: "p", text: "This is sample text that shows how a lessons piece is laid out. A real piece would name the mistake plainly in the first paragraph." },
      { type: "h2", id: "the-mistake", text: "The mistake" },
      { type: "p", text: "Lessons pieces explain what happened and what it cost, in time, money or trust." },
      { type: "quote", text: "Pull quotes are only used for words the author actually wrote or said and approved.", cite: "Editorial standard" },
      { type: "h2", id: "what-id-do-differently", text: "What I'd do differently" },
      { type: "p", text: "A real piece would close with the change the founder made and how it worked out." },
    ],
  },
];
