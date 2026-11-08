import type { ReactNode } from "react";

/**
 * A label on a small 3D cube that rolls to its second face when the parent with
 * the `flip-host` class is hovered, focused or open. The back face is decorative
 * (aria-hidden), so screen readers hear the label once.
 */
export default function FlipLabel({ children }: { children: ReactNode }) {
  return (
    <span className="nav-flip">
      <span className="nav-cube">
        <span className="nav-face nav-face-front">{children}</span>
        <span className="nav-face nav-face-back" aria-hidden="true">{children}</span>
      </span>
    </span>
  );
}
