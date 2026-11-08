/**
 * DEMONSTRATION CONTENT ONLY.
 * Replace with HSR Founders Circle approved copy, genuine photographs and permissions.
 * Do not publish fictional member testimonials, dates or community metrics as facts.
 */
export const brand = {
  name: "HSR Founders Circle",
  shortName: "HSRFC",
  tagline: "Good founders. Better together.",
  region: "Bengaluru, India",
  vision: "10,000 verified and engaged founders across India",
  accent: "#f43138",
};

export type CommunityEvent = {
  id: string;
  title: string;
  eyebrow: string;
  category: "Networking" | "Workshop" | "Mentorship" | "Highlights";
  status: "Concept" | "Past-style highlight";
  image: string;
  summary: string;
  location: string;
  dateLabel: string;
  type: "Upcoming concept" | "Archive concept";
};

export const events: CommunityEvent[] = [
  {
    id: "founder-open-table",
    title: "The Founder Open Table",
    eyebrow: "FOUNDER NETWORKING",
    category: "Networking",
    status: "Concept",
    image: "/assets/founder-networking-wide.webp",
    summary: "A focused evening for useful conversations and thoughtful introductions.",
    location: "Bengaluru · Venue to be confirmed",
    dateLabel: "Date to be announced",
    type: "Upcoming concept",
  },
  {
    id: "growth-lab",
    title: "Practical Growth Lab",
    eyebrow: "WORKSHOP FORMAT",
    category: "Workshop",
    status: "Concept",
    image: "/assets/founder-speaker.webp",
    summary: "Practical lessons and working sessions led by experienced builders.",
    location: "Bengaluru · Venue to be confirmed",
    dateLabel: "Date to be announced",
    type: "Upcoming concept",
  },
  {
    id: "founders-get-together",
    title: "Founders Get-Together",
    eyebrow: "EVENT HIGHLIGHT STYLE",
    category: "Highlights",
    status: "Past-style highlight",
    image: "/assets/founder-get-together.webp",
    summary: "An example of how a completed founder gathering could be archived.",
    location: "Bengaluru · Example event gallery",
    dateLabel: "Illustrative archive",
    type: "Archive concept",
  },
  {
    id: "mentorship-circle",
    title: "Mentor Office Hours",
    eyebrow: "MENTORSHIP FORMAT",
    category: "Mentorship",
    status: "Concept",
    image: "/assets/founder-roundtable.webp",
    summary: "Small-group guidance around a focused founder challenge.",
    location: "Online or Bengaluru",
    dateLabel: "Date to be announced",
    type: "Upcoming concept",
  },
];

export type GalleryItem = { id: number; image: string; title: string; tag: "Networking" | "Talks" | "Get-togethers" | "Roundtables" };
export const gallery: GalleryItem[] = [
  { id: 1, image: "/assets/founder-conversation.webp", title: "Founder introductions", tag: "Networking" },
  { id: 2, image: "/assets/founder-roundtable.webp", title: "Small-group learning", tag: "Roundtables" },
  { id: 3, image: "/assets/founder-speaker.webp", title: "Community speaker sessions", tag: "Talks" },
  { id: 4, image: "/assets/founder-group.webp", title: "Community get-togethers", tag: "Get-togethers" },
  { id: 5, image: "/assets/founder-candid.webp", title: "Conversation moments", tag: "Networking" },
  { id: 6, image: "/assets/founder-audience.webp", title: "Founder learning sessions", tag: "Talks" },
  { id: 7, image: "/assets/founder-community.webp", title: "Shared experiences", tag: "Get-togethers" },
  { id: 8, image: "/assets/founder-networking-wide.webp", title: "Networking in action", tag: "Networking" },
];

export const testimonials = [
  { id: 1, quote: "The most useful founder conversations often start with someone genuinely trying to help.", name: "Founder story placeholder", role: "Approved member quote to be added", image: "/assets/testimonial-portrait-1.webp" },
  { id: 2, quote: "A great community gives us more than contacts. It gives us different perspectives.", name: "Founder story placeholder", role: "Approved member quote to be added", image: "/assets/testimonial-portrait-2.webp" },
  { id: 3, quote: "The right introduction can turn a hard problem into a real opportunity.", name: "Founder story placeholder", role: "Approved member quote to be added", image: "/assets/testimonial-portrait-3.webp" },
];

export const spotlight = [
  { id: 1, name: "Founder spotlight", role: "B2B SaaS", theme: "From idea to first customers", image: "/assets/founder-person-1.webp", story: "A future story about finding early product-market fit and learning from peers." },
  { id: 2, name: "Founder spotlight", role: "D2C / Commerce", theme: "Building a brand from scratch", image: "/assets/founder-person-2.webp", story: "A future story about operations, distribution and community-led growth." },
  { id: 3, name: "Founder spotlight", role: "Technology", theme: "Shipping products that solve problems", image: "/assets/founder-person-3.webp", story: "A future story about product decisions, feedback and resilience." },
];

export const programs = [
  { slug: "circle-breakfast", name: "Circle Breakfast", category: "CONNECT", icon: "Coffee", description: "A focused breakfast with a small group of founders and useful introductions.", format: "Monthly concept · 12–20 members", publicFormat: "Small group · 12–20 founders", launch: true, audience: "Founders seeking deeper relationships", howItRuns: ["A small table of founders, seated so you meet people outside your usual circle", "A short round where everyone shares what they’re working on and what they need", "Organizers suggest introductions between people who should talk"], takeaway: "Two or three new founder relationships, and at least one useful introduction." },
  { slug: "founder-hot-seat", name: "Founder Hot Seat", category: "SOLVE", icon: "Lightbulb", description: "One founder shares a real business challenge and peers offer practical perspectives.", format: "Focused working session", publicFormat: "Focused working session", launch: true, audience: "Founders with a defined challenge", howItRuns: ["One founder brings a real, current challenge — hiring, pricing, a stalled deal", "Peers ask questions first, then offer practical perspectives from their own experience", "The founder leaves with options and, often, people offering to help further"], takeaway: "Clear options on one hard problem, from founders who have faced something similar." },
  { slug: "founders-after-hours", name: "Founders After Hours", category: "BELONG", icon: "Users", description: "Relaxed meetups that create lasting community relationships.", format: "Community social format", publicFormat: "Relaxed social evening", launch: true, audience: "Open community and verified founders", howItRuns: ["A relaxed evening without an agenda, presentations or pitches", "Open to members, with verified founders and newer members mixing freely", "The place where acquaintances from other gatherings become friends"], takeaway: "The kind of relationships that make it easy to ask for help later." },
  { slug: "circle-tables", name: "Circle Tables", category: "GROW", icon: "MessageSquare", description: "Small recurring peer groups for honest conversations and accountability.", format: "Proposed Phase 2 · 6–8 founders", audience: "Curated verified founders" },
  { slug: "mentor-office-hours", name: "Mentor Office Hours", category: "LEARN", icon: "GraduationCap", description: "Practical expert guidance for startup growth, hiring, sales and operations.", format: "Proposed Phase 2", audience: "Verified and Premium members" },
  { slug: "build-and-show", name: "Build & Show", category: "SHARE", icon: "Presentation", description: "Short founder demos, useful feedback and product discovery.", format: "Proposed Phase 2", audience: "Builders and product founders" },
];

/** What a free member actually gets today. Shown on the live site; keep it true. */
export const liveMemberFeatures = [
  "A member account with secure Google sign-in",
  "Free founder verification, reviewed by organizers",
  "A place in the HSR founder community and its gatherings",
  "New member features as they launch",
];

export const memberFeatures = [
  "Founder directory and controlled introductions",
  "Event discovery and registrations",
  "Ask & Offer community board",
  "Chapter updates and community resources",
  "Founder verification independent of payment",
];

export const premiumFeatures = [
  "Everything in Free",
  "Curated introduction opportunities",
  "Selected mentor sessions and roundtables",
  "Priority access where available",
  "Approved premium partner benefits",
];

export const faq = [
  { q: "Can I join if I'm not yet a founder?", a: "Yes. The community is open, while the verified-founder tier requires additional review." },
  { q: "Is founder verification included in Premium?", a: "Founder verification and membership payment are separate. Paying never grants a verified credential automatically." },
  { q: "Can an existing WhatsApp member claim an account?", a: "The planned flow verifies contact ownership and matches a leadership-approved historical member record before allowing a claim." },
  { q: "Are membership and program prices final?", a: "No. Premium pricing and program entitlements remain product hypotheses until HSR Founders Circle leadership approves them." },
];
