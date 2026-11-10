// Turns a checklist link into a label and URL, using the same data the linked pages render.
import { DPIIT_LINKS } from "../government-support.ts";
import { getIdeaTool } from "../idea-tools/registry.ts";
import { templates } from "../templates.ts";
import type { JourneyLink, JourneyStage } from "./stages.ts";

export interface ResolvedLink {
  label: string;
  href: string;
  /** Official sites open in a new tab. */
  external: boolean;
  /** Short tag for the UI, e.g. "Tool" or "Template". */
  kind: "Tool" | "Template" | "Page" | "Official site";
}

/** Null when the link no longer points at anything (the tests make sure that never ships). */
export function resolveLink(link: JourneyLink): ResolvedLink | null {
  switch (link.kind) {
    case "tool": {
      const tool = getIdeaTool(link.slug);
      return tool ? { label: tool.title, href: `/resources/tools/${tool.slug}`, external: false, kind: "Tool" } : null;
    }
    case "template": {
      const t = templates.find((x) => x.slug === link.slug);
      return t ? { label: t.title, href: `/resources/templates#${t.slug}`, external: false, kind: "Template" } : null;
    }
    case "page":
      return { label: link.label, href: link.href, external: false, kind: "Page" };
    case "dpiit":
      return { label: link.label, href: DPIIT_LINKS[link.key], external: true, kind: "Official site" };
  }
}

/** Unique resolved links across a stage's checklist, in checklist order. */
export function stageResources(stage: JourneyStage): ResolvedLink[] {
  const seen = new Set<string>();
  const out: ResolvedLink[] = [];
  for (const item of stage.checklist) {
    for (const link of item.links) {
      const r = resolveLink(link);
      if (!r || seen.has(r.href)) continue;
      seen.add(r.href);
      out.push(r);
    }
  }
  return out;
}
