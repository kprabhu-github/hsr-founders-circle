// Site navigation, grouped by topic. Shared by the desktop menus and the mobile menu
// so the two never drift apart. Keep hints honest: planned things say "Planned".
import {
  BadgeCheck, BookOpen, Route, Calculator, CalendarDays, FileText, GraduationCap, HandHeart, Handshake, Images, Info, Landmark, Layers, Mic, Newspaper, Orbit,
  Repeat, Rocket, TrendingUp, UsersRound, Wallet, type LucideIcon,
} from "lucide-react";

export interface NavItem { href: string; label: string; hint: string; Icon: LucideIcon }
export interface NavGroup { title?: string; items: NavItem[] }
export interface NavMenu {
  id: string;
  label: string;
  /** Icon shown on the desktop trigger. */
  Icon: LucideIcon;
  /** Path prefixes that make this menu the "current" one. */
  sections: string[];
  groups: NavGroup[];
  footer?: { href: string; label: string };
}

export const NAV_MENUS: NavMenu[] = [
  {
    id: "about",
    label: "About",
    Icon: Orbit,
    sections: ["/about", "/membership", "/partners"],
    groups: [{
      items: [
        { href: "/about", label: "Our story", hint: "Why the Circle exists and how it runs", Icon: Info },
        { href: "/membership", label: "Membership", hint: "What members get, and how to join", Icon: BadgeCheck },
        { href: "/partners", label: "Partners", hint: "Organisations that back the Circle", Icon: Handshake },
      ],
    }],
    footer: { href: "/join", label: "Join the Circle" },
  },
  {
    id: "community",
    label: "Community",
    Icon: UsersRound,
    sections: ["/founders", "/circles", "/mentorship"],
    groups: [{
      items: [
        { href: "/founders", label: "Founders", hint: "Meet founders building in the Circle", Icon: UsersRound },
        { href: "/circles", label: "Circles", hint: "Planned sector peer groups", Icon: Layers },
        { href: "/mentorship/get-a-mentor", label: "Get a mentor", hint: "Someone who's solved your problem", Icon: GraduationCap },
        { href: "/mentorship/become-a-mentor", label: "Become a mentor", hint: "Give a little time back", Icon: HandHeart },
      ],
    }],
  },
  {
    id: "events",
    label: "Events",
    Icon: CalendarDays,
    sections: ["/events", "/programs", "/gallery"],
    groups: [{
      items: [
        { href: "/events", label: "Events", hint: "Gatherings and how they work", Icon: CalendarDays },
        { href: "/programs", label: "Programs", hint: "Breakfasts, Hot Seats and After Hours", Icon: Repeat },
        { href: "/programs/circle-connect", label: "Circle Connect", hint: "Pilot: find your next customer conversation", Icon: Handshake },
        { href: "/programs/pitch-ready", label: "Pitch Ready", hint: "Planned: accelerator application prep", Icon: Rocket },
        { href: "/gallery", label: "Gallery", hint: "The look and feel of gatherings", Icon: Images },
      ],
    }],
  },
  {
    id: "resources",
    label: "Resources",
    Icon: BookOpen,
    sections: ["/resources"],
    groups: [
      {
        title: "Build and fund",
        items: [
          { href: "/resources/journey", label: "Founder journey", hint: "Find your stage and the next step", Icon: Route },
          { href: "/resources/tools", label: "Founder tools", hint: "Calculators, scorecards and AI research", Icon: Calculator },
          { href: "/resources/funding", label: "Funding directory", hint: "Investors, grants and deadlines", Icon: Wallet },
          { href: "/resources/government-support", label: "Government support", hint: "DPIIT, schemes and Karnataka help", Icon: Landmark },
          { href: "/resources/investors", label: "Investor readiness", hint: "Prepare before you pitch", Icon: TrendingUp },
          { href: "/resources/templates", label: "Founder templates", hint: "Updates, scripts and scorecards", Icon: FileText },
        ],
      },
      {
        title: "Read and learn",
        items: [
          { href: "/resources/startup-news", label: "Startup news", hint: "Sourced and explained", Icon: Newspaper },
          { href: "/resources/blogs", label: "Founder blogs", hint: "First-hand playbooks", Icon: BookOpen },
          { href: "/resources/speakers", label: "Speakers", hint: "Practical sessions at gatherings", Icon: Mic },
        ],
      },
    ],
    footer: { href: "/resources", label: "Browse the resources hub" },
  },
];

/** True when `pathname` is `section` or a page beneath it. */
function inSection(pathname: string, section: string): boolean {
  return pathname === section || pathname.startsWith(`${section}/`);
}

export function isMenuActive(menu: NavMenu, pathname: string): boolean {
  return menu.sections.some((s) => inSection(pathname, s));
}

/** The single item that best matches the path (longest href wins), so /programs/pitch-ready doesn't also light up /programs. */
export function activeItemHref(pathname: string): string | null {
  const all = NAV_MENUS.flatMap((m) => m.groups.flatMap((g) => g.items.map((i) => i.href)));
  return all.filter((h) => inSection(pathname, h)).sort((a, b) => b.length - a.length)[0] ?? null;
}
