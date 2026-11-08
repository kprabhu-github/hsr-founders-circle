import type { ReactNode } from "react";

/**
 * A hand-drawn underline that "writes" itself under a word once, on load.
 * Decorative only (aria-hidden); the word itself is ordinary text.
 */
export default function Scribble({ children }: { children: ReactNode }) {
  return (
    <span className="scribble">
      {children}
      <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M4 15.5c34-6.2 70-8.6 106-6.4 28 1.7 47 6.1 79 5.2 36-1 70-6.6 108-7.9" pathLength={1} />
        <path d="M22 20.2c48-4 98-4.6 152-2.7 30 1 56 .6 92-2.4" pathLength={1} />
      </svg>
    </span>
  );
}
