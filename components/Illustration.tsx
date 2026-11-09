// Original hand-drawn line illustrations for the Circle (not from any illustration pack).
// Ink follows `currentColor`, the accent uses --red and the background blob uses --soft,
// so every drawing retints from CSS. All are decorative: hidden from screen readers.
import type { ReactNode } from "react";

/* Shared shapes: class names are styled in globals.css (.illo .k / .r / .s / .w). */
const BLOB_A = "M40 104C28 62 62 28 112 26c50-2 90 20 96 62 6 44-22 82-68 90-50 8-90-26-100-74z";
const BLOB_B = "M30 112c-4-40 30-78 82-82 52-4 92 26 98 66 6 42-30 76-80 80-54 4-96-24-100-64z";
const GROUND = "M22 178c44-3 152-3 196 0";

const Blob = ({ d = BLOB_A }: { d?: string }) => <path className="s" d={d} />;
const Ground = () => <path d={GROUND} />;
const Spark = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y - 6}v12M${x - 6} ${y}h12`} />;

/** Head-and-shoulders figure. `shirt` picks the torso fill. */
function Person({ x, y, shirt = "w", hair = "short" }: { x: number; y: number; shirt?: "w" | "r"; hair?: "short" | "bun" | "long" }) {
  return (
    <g>
      <path className={shirt} d={`M${x - 26} ${y + 48}c0-22 11-33 26-33s26 11 26 33z`} />
      <circle className="w" cx={x} cy={y} r={13} />
      {hair === "short" && <path className="k" d={`M${x - 13} ${y - 1}c-1-10 6-16 14-16 9 0 14 6 13 14-6-4-14-5-20-2-3 1-5 3-7 4z`} />}
      {hair === "bun" && <><path className="k" d={`M${x - 13} ${y - 2}c0-9 6-14 13-14s13 5 13 13c-8-5-18-6-26 1z`} /><circle className="k" cx={x + 6} cy={y - 17} r={5} /></>}
      {hair === "long" && <path className="k" d={`M${x - 14} ${y + 10}c-3-16 0-28 14-28s17 12 14 28c-2-8-4-14-6-17-6 2-12 2-17-1-2 5-4 11-5 18z`} />}
    </g>
  );
}

const SCENES = {
  /** Two founders talking over coffee. */
  conversation: (
    <>
      <Blob />
      <path className="r" d="M98 34h46a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8h-24l-10 9v-9h-12a8 8 0 0 1-8-8V42a8 8 0 0 1 8-8z" />
      <circle className="w" cx="108" cy="49" r="2.6" stroke="none" /><circle className="w" cx="121" cy="49" r="2.6" stroke="none" /><circle className="w" cx="134" cy="49" r="2.6" stroke="none" />
      <Person x={68} y={92} />
      <Person x={172} y={90} shirt="r" hair="bun" />
      <path className="w" d="M92 138h56v6H92z" />
      <path d="M104 144v34M136 144v34" />
      <path className="w" d="M108 126h11v12h-11z" /><path d="M119 129c5 0 5 7 0 7" />
      <path className="w" d="M126 128h10v10h-10z" />
      <path d="M112 120c-1-3 2-4 1-7M130 122c-1-3 2-4 1-7" />
      <Ground />
    </>
  ),
  /** Three founders inside a dashed circle. */
  circle: (
    <>
      <Blob d={BLOB_B} />
      <circle cx="120" cy="108" r="72" strokeDasharray="3 8" />
      <Person x={120} y={58} shirt="r" />
      <Person x={70} y={118} hair="long" />
      <Person x={170} y={118} hair="bun" />
      <path d="M96 92l-10 12M144 92l10 12M100 160h40" strokeDasharray="2 6" />
      <Spark x={200} y={44} /><Spark x={36} y={60} />
    </>
  ),
  /** A one-to-one video call on a laptop. */
  videoCall: (
    <>
      <Blob />
      <path className="w" d="M62 48h116a6 6 0 0 1 6 6v76H56V54a6 6 0 0 1 6-6z" />
      <path className="r" d="M68 58h104v64H68z" />
      <circle className="w" cx="120" cy="84" r="11" />
      <path className="w" d="M100 122c0-14 9-21 20-21s20 7 20 21z" />
      <path className="w" d="M44 130h152l-10 14H54z" />
      <path d="M108 137h24" />
      <circle className="k" cx="160" cy="66" r="3" stroke="none" />
      <path className="w" d="M24 56h34a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H40l-8 7v-7h-8a6 6 0 0 1-6-6V62a6 6 0 0 1 6-6z" />
      <path d="M30 65h22M30 71h14" />
      <path className="w" d="M196 150h18v22a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6z" /><path d="M214 156c7 0 7 12 0 12" />
      <path d="M200 144c-1-3 2-5 1-8M208 144c-1-3 2-5 1-8" />
      <Ground />
    </>
  ),
  /** A mentor explaining a chart on a whiteboard. */
  mentor: (
    <>
      <Blob d={BLOB_B} />
      <path className="w" d="M108 38h98v74h-98z" />
      <path d="M126 112l-8 66M188 112l8 66M157 112v20" />
      <path d="M120 98l20-18 16 10 24-26" />
      <path className="r" d="M174 58l12-2-2 12z" />
      <path d="M120 52h28M120 60h18" />
      <path className="r" d="M48 178c-2-40 4-66 24-70 20 4 26 30 24 70" />
      <circle className="w" cx="72" cy="86" r="13" />
      <path className="k" d="M59 85c-1-10 6-16 14-16 9 0 14 6 13 14-6-4-14-5-20-2-3 1-5 3-7 4z" />
      <path d="M90 124c8-6 16-12 24-16" /><circle className="w" cx="116" cy="107" r="3.5" />
      <Ground />
    </>
  ),
  /** A founder presenting a pitch with a growing chart. */
  pitch: (
    <>
      <Blob />
      <path className="w" d="M34 40h110v78H34z" />
      <path d="M89 118v14M70 150l19-18 19 18" />
      <path className="w" d="M50 98h14v12H50z" /><path className="w" d="M72 84h14v26H72z" />
      <path className="r" d="M94 64h14v46H94z" />
      <path d="M48 58l26-6 22-12 24-4M112 30l10 6-8 8" />
      <path className="w" d="M150 178c-2-40 4-66 24-70 20 4 26 30 24 70" />
      <path className="k" d="M158 102c-4-20 0-34 16-34s20 14 16 34z" />
      <circle className="w" cx="174" cy="88" r="12" />
      <path className="k" d="M161 86c1-9 6-14 13-14s12 5 13 13c-8-1-16-4-20-9-2 4-4 7-6 10z" />
      <path d="M156 124c-6 2-10 0-14-4" /><path className="k" d="M136 112l6-2 4 10-6 2z" />
      <Spark x={206} y={50} />
      <Ground />
    </>
  ),
  /** A member card with a verified rosette. */
  badge: (
    <>
      <Blob d={BLOB_B} />
      <path className="w" d="M40 56h120a8 8 0 0 1 8 8v76a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8V64a8 8 0 0 1 8-8z" />
      <circle className="w" cx="70" cy="96" r="16" />
      <path className="k" d="M56 96c0-10 6-15 14-15s14 5 14 14c-8-5-20-6-28 1z" />
      <path d="M100 86h48M100 98h36M100 110h44M48 130h104" />
      <path className="r" d="M168 136l-8 34 14-8 10 12 4-34zM184 136l12 32 4-14 14 2-12-30z" />
      <circle className="r" cx="180" cy="124" r="26" />
      <path stroke="#fff" strokeWidth="3.2" d="M168 124l8 8 16-16" />
      <Spark x={206} y={64} /><Spark x={26} y={160} />
    </>
  ),
  /** A calendar page with one date circled in red. */
  calendar: (
    <>
      <Blob />
      <path className="w" d="M48 52h128a6 6 0 0 1 6 6v108H42V58a6 6 0 0 1 6-6z" />
      <path className="k" d="M42 58a6 6 0 0 1 6-6h128a6 6 0 0 1 6 6v18H42z" />
      <path className="w" d="M74 40v22M150 40v22" />
      {[0, 1, 2, 3].flatMap((row) => [0, 1, 2, 3, 4].map((col) => (
        row === 2 && col === 3 ? null : <circle key={`${row}-${col}`} className="k" stroke="none" cx={62 + col * 25} cy={94 + row * 20} r="2.6" />
      )))}
      <circle className="r" cx="137" cy="134" r="11" />
      <path stroke="#fff" strokeWidth="2.6" d="M132 134l4 4 7-8" />
      <path className="w" d="M188 146h22v22a6 6 0 0 1-6 6h-10a6 6 0 0 1-6-6z" /><path d="M210 152c8 0 8 13 0 13" />
      <path d="M194 140c-1-3 2-5 1-8M203 140c-1-3 2-5 1-8" />
      <Ground />
    </>
  ),
  /** Photo prints and a camera. */
  gallery: (
    <>
      <Blob d={BLOB_B} />
      <g transform="rotate(-8 82 86)"><path className="w" d="M46 46h72v84H46z" /><path d="M54 54h56v54H54z" /><path d="M54 98l16-16 12 12 8-8 20 18" /><circle cx="96" cy="68" r="6" /></g>
      <g transform="rotate(7 150 84)"><path className="w" d="M114 42h72v84h-72z" /><path className="r" d="M122 50h56v54h-56z" /><circle className="w" cx="160" cy="66" r="7" /><path className="w" d="M122 104l18-22 14 14 10-8 14 16z" /></g>
      <path className="w" d="M78 136h84a6 6 0 0 1 6 6v30H72v-30a6 6 0 0 1 6-6z" />
      <path className="w" d="M104 136l6-10h20l6 10" />
      <circle className="w" cx="120" cy="156" r="13" /><circle className="r" cx="120" cy="156" r="6" />
      <circle className="k" cx="152" cy="147" r="2.6" stroke="none" />
      <Spark x={204} y={150} />
    </>
  ),
  /** Coin stacks growing into a plant. */
  growth: (
    <>
      <Blob />
      {[0, 1, 2].map((i) => <path key={`a${i}`} className="w" d={`M50 ${170 - i * 10}c0-4 30-4 30 0v8c0 4-30 4-30 0z`} />)}
      {[0, 1, 2, 3, 4].map((i) => <path key={`b${i}`} className="w" d={`M98 ${170 - i * 10}c0-4 30-4 30 0v8c0 4-30 4-30 0z`} />)}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={`c${i}`} className="w" d={`M146 ${170 - i * 10}c0-4 30-4 30 0v8c0 4-30 4-30 0z`} />)}
      <path d="M161 108c0-20 2-34 6-48" />
      <path className="r" d="M163 84c-18-2-28-12-28-26 16 0 26 10 28 26z" />
      <path className="w" d="M165 70c4-16 16-24 30-22-2 16-14 24-30 22z" />
      <path d="M40 118l30-22 22 10 30-30M110 70h14v14" />
      <Spark x={200} y={110} />
      <Ground />
    </>
  ),
  /** A stack of documents with an approval stamp. */
  documents: (
    <>
      <Blob d={BLOB_B} />
      <path className="w" d="M62 50h96v118H62z" transform="rotate(-6 110 110)" />
      <path className="w" d="M70 44h96v122H70z" />
      <path d="M84 64h52M84 78h68M84 90h60M84 102h68M84 114h40" />
      <circle className="r" cx="138" cy="140" r="18" />
      <circle cx="138" cy="140" r="12" stroke="#fff" strokeWidth="2" />
      <path stroke="#fff" strokeWidth="2.6" d="M132 140l4 4 8-9" />
      <path className="w" d="M178 70l14 6-34 82-14-6z" /><path className="k" d="M144 152l14 6-12 12z" />
      <Ground />
    </>
  ),
  /** A wrench and gear over a laptop: founder tools. */
  tools: (
    <>
      <Blob />
      <path className="w" d="M58 96h124a6 6 0 0 1 6 6v54H52v-54a6 6 0 0 1 6-6z" />
      <path d="M62 106h116v42H62z" />
      <path className="w" d="M40 156h160l-10 14H50z" />
      <path d="M74 118h40M74 128h56M74 138h30" />
      <g transform="translate(150 70)">
        <path className="r" d="M0-30l7 1 3 8 7 3 7-4 6 6-4 7 3 7 8 3v8l-8 3-3 7 4 7-6 6-7-4-7 3-3 8H-7l-3-8-7-3-7 4-6-6 4-7-3-7-8-3V-7l8-3 3-7-4-7 6-6 7 4 7-3 3-8z" />
        <circle className="w" r="10" />
      </g>
      <path className="w" d="M66 40c-10 0-16 10-12 18l-20 24 8 8 24-20c8 4 18-2 18-12l-8 4-8-8z" />
      <Spark x={36} y={130} />
      <Ground />
    </>
  ),
  /** A folded newspaper with a red headline. */
  news: (
    <>
      <Blob d={BLOB_B} />
      <path className="w" d="M48 48h132v112a10 10 0 0 1-10 10H48z" />
      <path className="w" d="M180 76h20v84a10 10 0 0 1-20 0" />
      <path className="r" d="M62 62h104v18H62z" />
      <path className="w" d="M62 92h46v38H62z" /><path d="M62 124l14-14 10 8 22-18" />
      <path d="M118 94h48M118 104h48M118 114h40M118 124h48M62 142h104M62 152h80" />
      <Spark x={28} y={66} />
      <Ground />
    </>
  ),
  /** An open notebook and pen. */
  writing: (
    <>
      <Blob />
      <path className="w" d="M28 70c30-8 60-6 92 6v94c-32-12-62-14-92-6z" />
      <path className="w" d="M120 76c32-12 62-14 92-6v94c-30-8-60-6-92 6z" />
      <path d="M44 92c20-4 42-3 62 3M44 108c20-4 42-3 62 3M44 124c20-4 42-3 62 3M44 140c14-3 28-3 40 0M136 95c20-6 42-7 62-3M136 111c20-6 42-7 62-3M136 127c14-4 30-5 44-4" />
      <path className="w" d="M196 26l14 14-58 58-18 4 4-18z" />
      <path className="r" d="M196 26l14 14 8-8a4 4 0 0 0 0-6l-8-8a4 4 0 0 0-6 0z" />
      <Ground />
    </>
  ),
  /** A shield with a keyhole: privacy and security. */
  shield: (
    <>
      <Blob d={BLOB_B} />
      <path className="r" d="M120 30l58 20v42c0 40-26 66-58 80-32-14-58-40-58-80V50z" />
      <path className="w" d="M120 46l42 15v31c0 30-18 50-42 62-24-12-42-32-42-62V61z" />
      <circle className="k" cx="120" cy="92" r="11" stroke="none" />
      <path className="k" d="M114 98h12l4 26h-20z" stroke="none" />
      <Spark x={40} y={64} /><Spark x={200} y={130} />
      <path d="M190 56c8 4 12 10 12 18M50 128c-6-6-8-12-8-20" strokeDasharray="2 6" />
    </>
  ),
  /** A signpost and a wandering dotted path: lost page. */
  lost: (
    <>
      <Blob />
      <path d="M30 168c30-10 20-40 50-46s30 30 60 20 20-50 50-50" strokeDasharray="3 8" />
      <path d="M196 64l10 10M206 64l-10 10" strokeWidth="3" />
      <path d="M110 178V40" strokeWidth="3" />
      <path className="r" d="M110 50h56l12 12-12 12h-56z" />
      <path className="w" d="M110 86H58l-12 12 12 12h52z" />
      <path stroke="#fff" d="M124 62h30" /><path d="M64 98h30" />
      <Ground />
    </>
  ),
  /** A founder waving hello. */
  wave: (
    <>
      <Blob d={BLOB_B} />
      <path className="r" d="M82 178c-2-44 8-74 38-78 30 4 40 34 38 78z" />
      <circle className="w" cx="120" cy="76" r="20" />
      <path className="k" d="M100 74c-1-15 9-24 21-24 13 0 21 9 19 21-9-6-21-8-30-3-4 2-7 4-10 6z" />
      <path d="M113 84c4 4 10 4 14 0" />
      <path className="r" d="M146 112l18-44 11 5-16 48z" />
      <path className="w" d="M168 56c0-6 4-8 7-6l2-6c3-2 7 0 7 4l3-3c3-1 6 2 5 5l-3 18c-1 6-8 10-14 8l-6-4z" />
      <path d="M196 40c4 2 6 6 6 10M200 32c6 3 10 9 10 16" />
      <path className="r" d="M52 58c-8-10 4-20 10-10 6-10 18 0 10 10l-10 10z" />
      <Ground />
    </>
  ),
  /** A microphone on a stand: speaking. */
  microphone: (
    <>
      <Blob />
      <path className="r" d="M104 44a16 16 0 0 1 32 0v40a16 16 0 0 1-32 0z" />
      <path stroke="#fff" d="M106 52h12M106 62h12M106 72h12" />
      <path d="M94 80c0 30 52 30 52 0M120 104v58M96 178c0-12 48-12 48 0" />
      <path d="M78 46c-8 10-8 30 0 40M62 36c-14 18-14 42 0 60M162 46c8 10 8 30 0 40M178 36c14 18 14 42 0 60" />
      <Ground />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IllustrationName = keyof typeof SCENES;

/** Decorative line illustration in the Circle palette. */
export default function Illustration({ name, className = "" }: { name: IllustrationName; className?: string }) {
  return (
    <svg
      className={`illo ${className}`.trim()}
      viewBox="0 0 240 200"
      width="240"
      height="200"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {SCENES[name]}
    </svg>
  );
}
