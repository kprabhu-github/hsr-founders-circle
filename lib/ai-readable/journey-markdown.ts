// Markdown copies of the Founder Journey pages, built from lib/journey/stages.ts.
import { resolveLink } from "../journey/links.ts";
import { JOURNEY_LAST_REVIEWED, JOURNEY_STAGES, type JourneyStage } from "../journey/stages.ts";
import { bullets, inline, link, numbered, renderDoc } from "./markdown.ts";
import { markdownPath } from "./site.ts";

export const JOURNEY_PATH = "/resources/journey";

const DISCLAIMER = `Written by the Founder Circle team, ${JOURNEY_LAST_REVIEWED}. General guidance, not legal, tax or financial advice.`;

export function journeyIndexPage(): string {
  return renderDoc({
    title: "Founder journey",
    summary: "The seven stages most startups go through, each with a practical checklist and links to the tools, templates and people that help. Founders pick their own stage; stages can be skipped or worked on at the same time.",
    path: JOURNEY_PATH,
    sections: [
      "## Stages",
      numbered(JOURNEY_STAGES.map((s) => `${link(s.label, markdownPath(`${JOURNEY_PATH}/${s.slug}`))}: ${inline(s.summary)} You're here if: ${inline(s.hereIf)}`)),
      DISCLAIMER,
    ],
  });
}

function itemLine(item: JourneyStage["checklist"][number]): string {
  const links = item.links.map(resolveLink).filter((l) => l !== null).map((l) => link(l.label, l.href));
  return `**${inline(item.title)}**: ${inline(item.why)}${links.length ? ` See: ${links.join(", ")}.` : ""}`;
}

export function journeyStagePage(stage: JourneyStage): string {
  const n = JOURNEY_STAGES.indexOf(stage) + 1;
  return renderDoc({
    title: `${stage.label} (stage ${n} of ${JOURNEY_STAGES.length})`,
    summary: stage.summary,
    path: `${JOURNEY_PATH}/${stage.slug}`,
    sections: [
      `You're here if: ${inline(stage.hereIf)}`,
      "## Questions to answer",
      bullets(stage.questions.map(inline)),
      "## Checklist",
      numbered(stage.checklist.map(itemLine)),
      DISCLAIMER,
      `Part of the ${link("Founder Circle founder journey", markdownPath(JOURNEY_PATH))}.`,
    ],
  });
}

/** Markdown for a journey path, or null when it isn't one. */
export function renderJourneyMarkdown(path: string): string | null {
  if (path === JOURNEY_PATH) return journeyIndexPage();
  const match = path.match(/^\/resources\/journey\/([a-z-]+)$/);
  if (!match) return null;
  const stage = JOURNEY_STAGES.find((s) => s.slug === match[1]);
  return stage ? journeyStagePage(stage) : null;
}
