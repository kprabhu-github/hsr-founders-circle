/**
 * Placeholder sections (AI concept photos, example profiles, sample quotes, concept
 * events, unapproved pricing) are shown only in preview mode, so the live site never
 * presents illustrative content as real.
 *
 * Preview mode is on during local development (`npm run dev`) and can be forced on a
 * staging deployment with NEXT_PUBLIC_SHOW_PREVIEW_CONTENT=true. Production builds
 * hide placeholders unless that variable is set.
 */
export const isPreviewMode: boolean =
  process.env.NEXT_PUBLIC_SHOW_PREVIEW_CONTENT === "true" ||
  (process.env.NEXT_PUBLIC_SHOW_PREVIEW_CONTENT !== "false" && process.env.NODE_ENV !== "production");
