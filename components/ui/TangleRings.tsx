"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

// Five nested text ribbons drawn as an upper semicircle, each slowly rotating.
// Ported from the "tangle footer" pattern to plain React + CSS: no Tailwind or
// animation library. Rotation is a CSS transform, paused off-screen, and the
// global prefers-reduced-motion rule in globals.css stops it entirely.

const RING_COUNT = 5;
const STROKE = 30;
const BEZIER_K = 0.5522847498;
const MIN_FONT = 13;
const MAX_FONT = 19;

type Ring = { d: string; length: number; cx: number; cy: number; fontSize: number; text: string; duration: number; phase: number; reverse: boolean; tone: "red" | "cream" };

/** Mulberry32: deterministic PRNG so rings stay stable across re-renders. */
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** A full circle as four cubic curves; the band clips it to the upper half. */
function circlePath(cx: number, cy: number, r: number): string {
  const o = r * BEZIER_K;
  const f = (n: number) => n.toFixed(1);
  return [
    `M ${f(cx + r)} ${f(cy)}`,
    `C ${f(cx + r)} ${f(cy + o)} ${f(cx + o)} ${f(cy + r)} ${f(cx)} ${f(cy + r)}`,
    `C ${f(cx - o)} ${f(cy + r)} ${f(cx - r)} ${f(cy + o)} ${f(cx - r)} ${f(cy)}`,
    `C ${f(cx - r)} ${f(cy - o)} ${f(cx - o)} ${f(cy - r)} ${f(cx)} ${f(cy - r)}`,
    `C ${f(cx + o)} ${f(cy - r)} ${f(cx + r)} ${f(cy - o)} ${f(cx + r)} ${f(cy)}`,
  ].join(" ");
}

const SEPARATOR = "   ✦   ";
// Average advance per character (caps, 800 weight, 0.12em tracking, spaces
// included), measured in the browser. Slightly high so copy stretches, never squashes.
const GLYPH_EM = 0.63;

/**
 * Fill a ring phrase by phrase (cycling from `start`) while the copy still fits.
 * The renderer then stretches letter spacing (textLength) so the copy ends exactly
 * where it starts: a seamless loop with no cut-off words. A ring too small for
 * any phrase gets the shortest one.
 */
function ringCopy(lines: string[], start: number, circumference: number, fontSize: number): string {
  const widthOf = (text: string) => text.length * fontSize * GLYPH_EM;
  const parts: string[] = [];
  let used = 0;
  let cursor = start;
  // Each pass takes the next phrase (in list order from the cursor) that still
  // fits, so short phrases plug gaps a long one would leave.
  for (let pass = 0; pass < lines.length * 4; pass++) {
    const offset = Array.from({ length: lines.length }, (_, k) => (cursor + k) % lines.length)
      .find((idx) => used + widthOf(lines[idx]! + SEPARATOR) <= circumference);
    if (offset === undefined) break;
    const segment = lines[offset]! + SEPARATOR;
    parts.push(segment);
    used += widthOf(segment);
    cursor = offset + 1;
  }
  if (parts.length > 0) return parts.join("");
  const shortest = lines.reduce((min, line) => (line.length < min.length ? line : min));
  return shortest + SEPARATOR;
}

function buildRings(width: number, height: number, lines: string[], seed: number): Ring[] {
  const rand = mulberry32(seed);
  const cx = width / 2;
  const cy = height;
  const pad = STROKE / 2 + 2;
  const outer = Math.max(Math.min(width / 2 - pad, height - pad), STROKE * 4);
  const fontSize = Math.min(MAX_FONT, Math.max(MIN_FONT, width * 0.016));

  return Array.from({ length: RING_COUNT }, (_, i) => {
    const r = (outer * (i + 1)) / RING_COUNT;
    return {
      d: circlePath(cx, cy, r),
      length: 2 * Math.PI * r,
      cx,
      cy,
      fontSize,
      // Offset each ring's starting phrase so neighbours read differently.
      text: ringCopy(lines, i * 3, 2 * Math.PI * r, fontSize),
      duration: 60 + i * 12 + rand() * 12,
      phase: rand(),
      reverse: i % 2 === 1,
      tone: i % 2 === 0 ? "red" : "cream",
    };
  });
}

export type TangleRingsProps = {
  /** Phrases spread across the rings; each ring fits as many whole phrases as it can. */
  lines: string[];
  /** Upper bound on band height in px; the default is half the width. */
  maxHeight?: number;
  seed?: number;
  className?: string;
};

export default function TangleRings({ lines, maxHeight = 460, seed = 23, className = "" }: TangleRingsProps) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    const visibility = new IntersectionObserver(([entry]) => setPaused(!(entry?.isIntersecting ?? true)), { rootMargin: "64px" });
    visibility.observe(el);
    return () => { resize.disconnect(); visibility.disconnect(); };
  }, []);

  const height = width > 0 ? Math.min(width / 2, maxHeight) : 0;
  const rings = useMemo(() => (height > 0 && lines.length > 0 ? buildRings(width, height, lines, seed) : []), [width, height, lines, seed]);

  return (
    <div ref={rootRef} className={`tangle-rings ${className}`} style={{ height: height || undefined }} aria-hidden="true">
      {rings.length > 0 && (
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            {rings.map((ring, i) => <path key={i} id={`${uid}-ring-${i}`} d={ring.d} fill="none" />)}
          </defs>
          {rings.map((ring, i) => (
            <g
              key={i}
              className={`tangle-ring is-${ring.tone}`}
              style={{
                transformOrigin: `${ring.cx}px ${ring.cy}px`,
                animationDuration: `${ring.duration}s`,
                animationDirection: ring.reverse ? "reverse" : "normal",
                animationDelay: `${-ring.phase * ring.duration}s`,
                animationPlayState: paused ? "paused" : "running",
              }}
            >
              <use href={`#${uid}-ring-${i}`} className="tangle-ribbon" strokeWidth={STROKE} fill="none" />
              <text fontSize={ring.fontSize} className="tangle-text" dominantBaseline="central">
                <textPath href={`#${uid}-ring-${i}`} textLength={ring.length} lengthAdjust="spacing">{ring.text}</textPath>
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
