"use client";

import { useEffect } from "react";

/**
 * Soft red glow that follows the pointer inside any element with the
 * `glow-surface` class (see globals.css). One shared listener, smoothed with
 * requestAnimationFrame. Mouse/pen only; skipped for "reduce motion".
 */
export default function MouseGlow() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    type State = { x: number; y: number; tx: number; ty: number };
    const states = new Map<HTMLElement, State>();
    let raf = 0;

    const tick = () => {
      let moving = false;
      states.forEach((s, el) => {
        s.x += (s.tx - s.x) * 0.14;
        s.y += (s.ty - s.y) * 0.14;
        el.style.setProperty("--mx", `${s.x.toFixed(1)}px`);
        el.style.setProperty("--my", `${s.y.toFixed(1)}px`);
        if (Math.abs(s.tx - s.x) > 0.5 || Math.abs(s.ty - s.y) > 0.5) moving = true;
      });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const el = (e.target as Element | null)?.closest<HTMLElement>(".glow-surface");
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const tx = e.clientX - rect.left;
      const ty = e.clientY - rect.top;
      let s = states.get(el);
      if (!s) {
        s = { x: tx, y: ty, tx, ty };
        states.set(el, s);
      }
      s.tx = tx;
      s.ty = ty;
      el.classList.add("is-glowing");
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onLeave = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(".glow-surface");
      if (el && !el.contains(e.relatedTarget as Node | null)) el.classList.remove("is-glowing");
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onLeave, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
