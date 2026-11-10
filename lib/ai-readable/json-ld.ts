// schema.org structured data. Only facts that are already on the page go in; nothing here
// should claim more than the visible content does (no ratings, member counts or prices).
import type { BlogPost } from "../blog/types.ts";
import type { CircleEvent } from "../events/types.ts";
import type { JourneyStage } from "../journey/stages.ts";
import { SITE_NAME, SITE_SUMMARY, absoluteUrl, SITE_URL } from "./site.ts";

type JsonLd = Record<string, unknown>;

/** Serialises for a <script type="application/ld+json"> tag. "<" is escaped so data can't close the tag. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export function siteJsonLd(): JsonLd[] {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/brand/founder-circle-logo.png"),
    description: SITE_SUMMARY,
    areaServed: { "@type": "City", name: "Bengaluru" },
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
  return [organization, website];
}

/** Article markup for a published post. Samples get none, so a layout example is never marked up as real. */
export function articleJsonLd(post: BlogPost): JsonLd | null {
  if (post.status !== "published") return null;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.summary,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    author: { "@type": "Person", name: post.author.name },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: absoluteUrl(`/resources/blogs/${post.slug}`),
    keywords: post.tags.join(", "),
  };
}

/** A journey stage as a HowTo: the visible checklist steps, nothing more. */
export function journeyStageJsonLd(stage: JourneyStage): JsonLd {
  const url = absoluteUrl(`/resources/journey/${stage.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `${stage.label}: founder checklist`,
    description: stage.summary,
    url,
    publisher: { "@id": `${SITE_URL}/#organization` },
    step: stage.checklist.map((item, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: item.title,
      text: item.why,
      url: `${url}#step-${item.id}`,
    })),
  };
}

const IST_OFFSET = "+05:30";

/** Event markup for published events only; sample events never get structured data. */
export function eventsJsonLd(events: readonly CircleEvent[]): JsonLd[] {
  return events.filter((e) => e.status === "published").map((e) => ({
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    description: e.summary,
    startDate: `${e.date}T${e.start}:00${IST_OFFSET}`,
    ...(e.end ? { endDate: `${e.date}T${e.end}:00${IST_OFFSET}` } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: e.venue ?? e.area,
      address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressRegion: "Karnataka", addressCountry: "IN", streetAddress: e.area },
    },
    organizer: { "@id": `${SITE_URL}/#organization` },
    url: e.rsvpUrl ?? absoluteUrl("/events"),
  }));
}
