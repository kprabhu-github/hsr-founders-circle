// Sector Circles and the Pitch Ready program.
//
// Both are PLANNED, not running. Leadership still has to approve which Circles launch and
// who hosts them. Keep `status: "planned"` until a Circle has a real host and a first date.
// The UI shows the status badge on every card, so nothing reads as operational early.

export type InitiativeStatus = "planned" | "forming" | "active";

export const STATUS_LABELS: Record<InitiativeStatus, string> = {
  planned: "Planned",
  forming: "Forming now",
  active: "Active",
};

export interface Circle {
  slug: string;
  name: string;
  icon: "Cpu" | "ShoppingBag" | "CircuitBoard" | "Sprout" | "Sparkles" | "Briefcase";
  forWho: string;
  talksAbout: string[];
  status: InitiativeStatus;
}

export const circles: Circle[] = [
  { slug: "saas-ai", name: "SaaS & AI Circle", icon: "Cpu", forWho: "Founders selling software, B2B or B2C, including AI-first products.", talksAbout: ["First 10 paying customers", "Pricing and packaging", "Selling to Indian and global buyers"], status: "planned" },
  { slug: "d2c-consumer", name: "D2C & Consumer Circle", icon: "ShoppingBag", forWho: "Brand builders in food, fashion, beauty, home and everyday products.", talksAbout: ["Unit economics and CAC", "Marketplaces vs your own site", "Manufacturing and inventory"], status: "planned" },
  { slug: "deeptech-hardware", name: "Deeptech & Hardware Circle", icon: "CircuitBoard", forWho: "Teams building devices, robotics, climate tech, biotech or research-led products.", talksAbout: ["Long build cycles and grants", "Prototyping and supply chain", "Finding patient capital"], status: "planned" },
  { slug: "bootstrapped", name: "Bootstrapped Circle", icon: "Sprout", forWho: "Founders growing on revenue, by choice or for now.", talksAbout: ["Profitable growth", "Cash flow and runway", "When (and whether) to raise"], status: "planned" },
  { slug: "women-founders", name: "Women Founders Circle", icon: "Sparkles", forWho: "Women founders and co-founders across every sector.", talksAbout: ["Fundraising and investor bias", "Building leadership teams", "Peer support that's honest"], status: "planned" },
  { slug: "services-agencies", name: "Services & Agencies Circle", icon: "Briefcase", forWho: "Agencies, studios, consultancies and tech services companies.", talksAbout: ["Moving from projects to retainers", "Hiring and utilisation", "Productising a service"], status: "planned" },
];

export const PITCH_READY = {
  status: "planned" as InitiativeStatus,
  tracks: [
    { title: "Application reviews", body: "Members who've been through accelerators, or raised from angels, read your application and tell you what's unclear, weak or missing." },
    { title: "Mock pitches", body: "Practise a ten-minute pitch with founders and operators playing investor, then get candid notes on story, numbers and Q&A." },
    { title: "Weekly working sessions", body: "A short, focused session each week during an application cycle, covering one topic at a time: market size, traction, the team slide." },
    { title: "Curated reading", body: "A short list of official guides and founder-written pieces worth your time, so you're not reading forty blogs the night before." },
  ],
  forWho: [
    "Founders applying to accelerators such as YC, Antler, Surge or government incubators",
    "Founders preparing for a first angel or pre-seed round",
    "Anyone who wants honest feedback before a pitch that matters",
  ],
  notIncluded: [
    "We don't take equity, charge fees or promise acceptance",
    "We're not affiliated with any accelerator or investor",
    "Feedback comes from peers, not a selection committee",
  ],
};
