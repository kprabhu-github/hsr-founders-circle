import type { ReactNode } from "react";

/**
 * Re-mounts on every navigation, so each page's content eases in gently
 * (header and footer stay put). Disabled under prefers-reduced-motion in globals.css.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
