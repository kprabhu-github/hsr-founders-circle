/* eslint-disable @next/next/no-img-element */
// Heading illustrations: people-based flat scenes from unDraw (free for commercial use,
// no attribution required), tinted to the brand red with a soft pink blob behind.
// Files live in /public/illustrations/scenes/<name>.svg

export const SURREAL_NAMES = [
  "story", "builders", "gathering", "connect", "gallery", "partners", "circle", "membership",
  "mentorGive", "mentorGet", "programs", "pitch", "government", "customer", "journey", "growth",
  "speaker", "news", "documents", "tools", "writing", "conversation",
] as const;

export type SurrealName = (typeof SURREAL_NAMES)[number];
export type PoseName = never;

export default function SurrealArt({ name, className = "" }: { name: SurrealName; className?: string }) {
  return (
    <img
      className={`surreal ${className}`.trim()}
      src={`/illustrations/scenes/${name}.svg`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
    />
  );
}
