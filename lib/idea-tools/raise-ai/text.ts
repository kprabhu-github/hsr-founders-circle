// Plain-text versions of AI results, for "Copy" buttons. Pure.
import type { BusinessPlan, InvestorUpdate, PitchDeck } from "./schemas.ts";

export function planToText(plan: BusinessPlan, companyName: string): string {
  const body = plan.sections.map((s) => `${s.title.toUpperCase()}\n\n${s.paragraphs.join("\n\n")}`).join("\n\n\n");
  return `${companyName}: business plan\n\n\n${body}`;
}

export function updateToText(u: InvestorUpdate): string {
  const sections = u.sections.map((s) => `${s.heading}\n${s.bullets.map((b) => `• ${b}`).join("\n")}`);
  const asks = u.asks.length ? [`How you can help\n${u.asks.map((a) => `• ${a}`).join("\n")}`] : [];
  return [`Subject: ${u.subject}`, `TL;DR: ${u.tldr}`, ...sections, ...asks, u.closing].join("\n\n");
}

export function deckToText(deck: PitchDeck): string {
  return deck.slides.map((s, i) => `${i + 1}. ${s.title}\n${s.headline}\n${s.bullets.map((b) => `• ${b}`).join("\n")}\nNotes: ${s.speakerNote}`).join("\n\n");
}
