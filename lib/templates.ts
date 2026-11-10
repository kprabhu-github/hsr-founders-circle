// Founder templates shown on /resources/templates. Plain text, written by the Founders Circle
// team, so members can copy and adapt them. Keep them short and practical; anything that
// touches law or tax must say to confirm with a professional.

export interface FounderTemplate {
  slug: string;
  title: string;
  useWhen: string;
  body: string;
  note?: string;
}

export const templates: FounderTemplate[] = [
  {
    slug: "investor-update",
    title: "Monthly investor update",
    useWhen: "Once a month, to investors, advisors, or anyone you'll ask for help later.",
    body: `Subject: [Company] update, [Month Year]

TL;DR: [One line on how the month went]

Numbers
- Revenue: ₹[x] ([+/- y]% vs last month)
- Cash in bank: ₹[x] · Net burn: ₹[x]/month · Runway: [x] months
- [One metric that matters most right now]: [x]

Wins
- [Win 1]
- [Win 2]

Challenges
- [What's hard, honestly]

Asks
- [A specific intro, hire or piece of advice you need]

Thanks, [Name]`,
  },
  {
    slug: "pitch-outline",
    title: "Pitch deck outline",
    useWhen: "Before you open slides. Get the story right first, then design it.",
    body: `1. Title: company name and one-line description
2. Problem: who has it, and how painful it is today
3. Solution: what you do, shown not told
4. Why now: what changed that makes this possible
5. Market: who pays, how many of them, and how you worked it out
6. Traction: the strongest true numbers you have
7. Business model: how you make money, and at what margin
8. Competition: what customers use today, and why you win
9. Team: why you are the people to build this
10. The ask: how much, what it gets you to, and by when`,
  },
  {
    slug: "customer-interview",
    title: "Customer discovery interview",
    useWhen: "Talking to potential customers before (or while) building. Listen far more than you talk.",
    body: `Intro: "I'm not selling anything. I'm trying to understand how you handle [problem]."

1. Tell me about the last time you dealt with [problem].
2. What did you do about it? What did you try first?
3. What was the hardest part?
4. How much time or money does it cost you today?
5. What have you tried that didn't work? Why not?
6. If you could wave a wand, what would change?
7. Who else should I talk to about this?

After: write down their exact words, not your interpretation.`,
    note: "Ask about past behaviour, not hypothetical future intentions. \"Would you buy this?\" tells you very little.",
  },
  {
    slug: "cofounder-checklist",
    title: "Co-founder agreement checklist",
    useWhen: "Before you incorporate, or before equity is issued. Easier to agree now than later.",
    body: `[ ] Equity split, and the reasoning behind it
[ ] Vesting: total period, cliff, and what happens on exit
[ ] Roles: who decides what, and how ties are broken
[ ] Time commitment: full-time from when?
[ ] Salaries: when founders start drawing one
[ ] IP: everything built is assigned to the company
[ ] Leaving: good-leaver and bad-leaver terms
[ ] Fundraising: who leads it, how dilution is shared
[ ] Disputes: how disagreements get resolved`,
    note: "A checklist to start the conversation, not legal advice. Have a lawyer turn your answers into a signed shareholders' agreement.",
  },
  {
    slug: "hiring-scorecard",
    title: "Hiring scorecard",
    useWhen: "Before the first interview for any role, so every interviewer judges the same things.",
    body: `Role: [Title]
Mission: [Why this role exists, in one sentence]

Outcomes in the first 6 months
1. [Measurable outcome]
2. [Measurable outcome]
3. [Measurable outcome]

Must-have skills (score 1–4)
- [Skill]: _
- [Skill]: _

Values and ways of working (score 1–4)
- [Value]: _

Decision: Strong yes / Yes / No / Strong no
Evidence for the score: [What they said or did]`,
  },
  {
    slug: "accelerator-prep",
    title: "Accelerator application prep sheet",
    useWhen: "A week before an accelerator deadline. Answer each in two sentences before writing the long form.",
    body: `- What are you making, in words a 12-year-old understands?
- Who is the customer, specifically?
- What have you built so far, and how many people use it?
- What's your traction, with real numbers and dates?
- Why are you the right team? What have you built before?
- What do you understand that others don't?
- Who are the competitors, and what do they get wrong?
- How will you make money?
- What's the biggest risk, and how will you reduce it?
- If accepted, what will you achieve by demo day?`,
    note: "Get two people outside your team to read it. Pitch Ready is planned to make this easier.",
  },
];
