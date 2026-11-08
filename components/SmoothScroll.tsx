"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Gentle momentum scrolling for mouse wheels and trackpads.
 * - Touch devices keep native scrolling (Lenis default: syncTouch off).
 * - Anyone with "reduce motion" switched on gets plain native scrolling.
 * - Anchor links (#apply, #trust …) glide to their section; html { scroll-padding-top }
 *   in globals.css keeps them clear of the sticky header (Lenis respects it).
 */
export default function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const start = () => {
      if (lenisRef.current || reducedMotion.matches) return;
      lenisRef.current = new Lenis({
        autoRaf: true,
        lerp: 0.12, // light touch: smooth, but never floaty
        smoothWheel: true,
        anchors: true, // offset below the sticky header comes from CSS scroll-padding-top
        allowNestedScroll: true, // dropdowns, tables and textareas scroll normally
      });
    };
    const stop = () => {
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
    const onPreferenceChange = () => (reducedMotion.matches ? stop() : start());

    start();
    reducedMotion.addEventListener("change", onPreferenceChange);
    return () => {
      reducedMotion.removeEventListener("change", onPreferenceChange);
      stop();
    };
  }, []);

  // New page: start at the top instantly (no long glide back up), unless jumping to an anchor.
  useEffect(() => {
    if (window.location.hash) return;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
