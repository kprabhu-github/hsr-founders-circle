/* eslint-disable @next/next/no-img-element */
// Heading illustrations: hand-inked people scenes (WebP, 1200x800).
// Files live in /public/illustrations/scenes/<name>.webp

export const SURREAL_NAMES = [
  "story", "builders", "gathering", "connect", "gallery", "partners", "circle", "membership",
  "mentorGive", "mentorGet", "programs", "pitch", "government", "customer", "journey", "growth",
  "speaker", "news", "documents", "tools", "writing", "conversation",
  "journey-idea", "journey-validation", "journey-setup", "journey-first-customers", "journey-team",
  "journey-fundraising", "journey-scaling", "funding", "tools-platform",
] as const;

export type SurrealName = (typeof SURREAL_NAMES)[number];
export type PoseName = never;

export default function SurrealArt({ name, className = "" }: { name: SurrealName; className?: string }) {
  return (
    <img
      className={`surreal ${className}`.trim()}
      src={`/illustrations/scenes/${name}.webp`}
      width={1200}
      height={800}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
    />
  );
}
