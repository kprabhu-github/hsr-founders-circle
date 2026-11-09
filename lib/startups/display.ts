// Pure display helpers for the startup directory, shared by server views and tests.

const EDITION_PREFIX = /^Conquest '\d{2}(?: · )?/;

/**
 * Shortlist label for a stored edition tag, without the programme name or year:
 * "Conquest '26 · Top 300" → "Top 300". A bare year edition ("Conquest '26") has no label.
 * Stored values stay unchanged so imports and history keep their provenance.
 */
export function editionLabel(edition: string): string | null {
  const label = edition.replace(EDITION_PREFIX, "").trim();
  return label && label !== edition ? label : null;
}

/** Distinct shortlist labels for a startup, in stored order. */
export function shortlistLabels(editions: readonly string[]): string[] {
  return [...new Set(editions.map(editionLabel).filter((l): l is string => l !== null))];
}

/** A shortlist filter value is a plain label like "Top 300"; old links may still carry the stored tag. */
export function normalizeShortlist(value: string | undefined): string | null {
  const raw = (value ?? "").trim().slice(0, 80);
  if (!raw) return null;
  const label = editionLabel(raw) ?? raw;
  return /^[A-Za-z0-9 ]{1,60}$/.test(label) ? label : null;
}

export type PageItem = number | "gap";

/**
 * Page numbers to show: always the first and last page, the current page and its
 * neighbours, with "gap" where pages are skipped. A gap of one page shows the page instead.
 */
export function pageItems(page: number, pages: number, around = 1): PageItem[] {
  if (pages <= 1) return [];
  const keep = new Set([1, pages]);
  for (let p = page - around; p <= page + around; p++) if (p >= 1 && p <= pages) keep.add(p);
  const sorted = [...keep].sort((a, b) => a - b);
  const items: PageItem[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev === 2) items.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) items.push("gap");
    items.push(p);
  });
  return items;
}

/** "25–48 of 3,316" style range for the current page. */
export function pageRange(page: number, pageSize: number, total: number): { from: number; to: number } {
  if (total <= 0) return { from: 0, to: 0 };
  const from = (page - 1) * pageSize + 1;
  return { from, to: Math.min(total, page * pageSize) };
}
