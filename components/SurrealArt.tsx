// Original illustrations for the Circle, drawn for this site (not from any illustration pack):
// outlined founders with black hair, white clothes and one spot of red, on a soft pink shape.
// Every scene is its own composition. Ink = currentColor, red = --illo-accent, pink = --soft.
// Decorative only, so hidden from assistive tech.
import type { ReactNode } from "react";

type Pt = [number, number];
type Tone = "w" | "r" | "k";

const RED = "var(--illo-accent, #f43138)";
const PINK = "var(--soft, #fff1f0)";
const GROUND = 290;

const strokeOf = (t: Tone) => (t === "w" ? "#fff" : t === "r" ? RED : "currentColor");
const fillOf = (t: Tone) => ({ fill: strokeOf(t) });

/* ---------- people ---------- */

type Pose = { aL: [Pt, Pt]; aR: [Pt, Pt]; lL: [Pt, Pt]; lR: [Pt, Pt]; head?: Pt };

const STAND: Pose = {
  aL: [[-19, -26], [-18, -4]], aR: [[19, -26], [18, -4]],
  lL: [[-7, 31], [-9, 62]], lR: [[7, 31], [9, 62]],
};
const pose = (o: Partial<Pose>): Pose => ({ ...STAND, ...o });
const SIT = pose({ lL: [[28, -2], [31, 32]], lR: [[25, 5], [38, 34]], aL: [[-8, -26], [10, -14]], aR: [[8, -26], [24, -12]] });

const POSES = {
  stand: STAND,
  point: pose({ aR: [[30, -52], [54, -62]] }),
  present: pose({ aR: [[32, -42], [58, -38]] }),
  wave: pose({ aR: [[28, -56], [31, -84]] }),
  cheer: pose({ aL: [[-28, -56], [-31, -84]], aR: [[28, -56], [31, -84]] }),
  hold: pose({ aL: [[-18, -26], [-5, -34]], aR: [[18, -26], [5, -34]] }),
  shake: pose({ aR: [[26, -32], [44, -32]] }),
  hug: pose({ aR: [[28, -50], [47, -48]] }),
  walk: pose({ lL: [[-14, 30], [-28, 60]], lR: [[12, 32], [14, 62]], aL: [[-16, -26], [-10, -6]], aR: [[22, -28], [32, -10]] }),
  sit: SIT,
  sitType: { ...SIT, aL: [[8, -30], [28, -22]], aR: [[12, -26], [32, -19]] },
  sitPoint: { ...SIT, aR: [[26, -48], [48, -58]] },
  sitChin: { ...SIT, aR: [[22, -18], [6, -50]] },
  sitRead: { ...SIT, aL: [[10, -28], [26, -38]], aR: [[12, -24], [28, -32]] },
  sitCup: { ...SIT, aR: [[22, -32], [30, -40]] },
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;

type HairKind = "short" | "curly" | "long" | "bun" | "bald" | "wavy";

function Hair({ kind }: { kind: HairKind }) {
  const k = { fill: "currentColor", stroke: "none" } as const;
  switch (kind) {
    case "short": return <path {...k} d="M-12.6 1C-15-11-9-17.5 0-17.5C9-17.5 15-11 12.6 1C11-4 8-8.5 2-9C-3-9.4-9-6-12.6 1z" />;
    case "curly": return <g {...k}><circle cx="-10" cy="-8" r="6" /><circle cx="-4" cy="-13.5" r="6.4" /><circle cx="4" cy="-14" r="6.4" /><circle cx="10.5" cy="-8" r="6" /><circle cx="-13" cy="-1" r="4.6" /><circle cx="13" cy="-1" r="4.6" /><circle cx="0" cy="-10" r="6" /></g>;
    case "long": return <path {...k} d="M-13.5 3C-18-14-9-19 0-19C9-19 18-14 13.5 3L15 26Q10.5 31 6.5 23L8.5 1C4-8-4-8-8.5 1L-6.5 23Q-10.5 31-15 26z" />;
    case "wavy": return <path {...k} d="M-13.5 3C-18-14-9-19 0-19C9-19 18-14 13.5 3C17 10 12 15 15 21Q9.5 27 8 19Q7 11 8.5 1C4-8-4-8-8.5 1Q-7 11-8 19Q-9.5 27-15 21C-12 15-17 10-13.5 3z" />;
    case "bun": return <g {...k}><path d="M-12.6 1C-15-12-8-17.5 0-17.5C8-17.5 15-12 12.6 1C10-5 6-9 0-9C-6-9-10-5-12.6 1z" /><circle cx="3" cy="-20" r="6" /></g>;
    default: return null;
  }
}

function Hand({ from, to }: { from: Pt; to: Pt }) {
  const ang = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return (
    <g transform={`translate(${to[0]} ${to[1]}) rotate(${ang})`}>
      <path d="M-4-4.4C1-5.4 8-5.2 11-2.8C12.6-1.4 12.4 0 11.2 1.4C9.6 3.4 5 5.4-1 4.8z" fill="#fff" strokeWidth="2.2" />
      <path d="M0-4.2C1.2-9.4 7-9.6 7.6-5" fill="#fff" strokeWidth="2.1" />
      <path d="M7.4-1.6h3.6M7 1.4h3.4" strokeWidth="1.2" />
    </g>
  );
}

function Shoe({ x, y, dir }: { x: number; y: number; dir: 1 | -1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <path fill="currentColor" stroke="none" d="M-6-7C-6-11 2-11 4-7C9-6 14-3 14 2H-7z" />
      <path stroke="#fff" strokeWidth="1.3" d="M-6 0H13" />
    </g>
  );
}

function P({
  x, y, s = 0.95, pose: pn = "stand", flip = false, top = "w", bottom = "k", hair = "short", beard = false, glasses = false, jacket = false,
}: {
  x: number; y: number; s?: number; pose?: PoseName; flip?: boolean; top?: Tone; bottom?: Tone; hair?: HairKind; beard?: boolean; glasses?: boolean; jacket?: boolean;
}) {
  const p = POSES[pn];
  const seated = p.lL[1][0] > 20;
  const limb = (pts: Pt[], widths: number[], t: Tone) => {
    const segs = pts.slice(1).map((q, i) => `M${pts[i].join(" ")}L${q.join(" ")}`);
    return (
      <g>
        {segs.map((d, i) => <path key={`o${i}`} d={d} strokeWidth={widths[i] + 4.6} />)}
        {segs.map((d, i) => <path key={`f${i}`} d={d} strokeWidth={widths[i]} style={{ stroke: strokeOf(t) }} />)}
      </g>
    );
  };
  const feminine = hair === "long" || hair === "wavy" || hair === "bun";
  const hx = p.head?.[0] ?? (p.aR[1][0] > 40 ? 2 : 0);
  const hy = p.head?.[1] ?? -67;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {limb([[-7, 2], ...p.lL], [14, 12], bottom)}
      {limb([[7, 2], ...p.lR], [14, 12], bottom)}
      <Shoe x={p.lL[1][0] - (seated ? 2 : 1)} y={p.lL[1][1] + 2} dir={seated ? 1 : -1} />
      <Shoe x={p.lR[1][0] + (seated ? 2 : 1)} y={p.lR[1][1] + 2} dir={seated ? 1 : 1} />
      <path d="M-15.5-47C-16-53-9-54-4-54.5Q0-52 4-54.5C9-54 16-53 15.5-47L13.5-20Q14.5-8 12.5 4Q0 8-12.5 4Q-14.5-8-13.5-20z" strokeWidth="2.6" style={fillOf(top)} />
      {jacket ? (
        <g><path d="M-4.5-54.5L0-34L4.5-54.5z" fill="#fff" strokeWidth="1.8" /><path d="M0-34V5M-4.5-54.5L-1-30M4.5-54.5L1-30" strokeWidth="1.8" /></g>
      ) : (
        <path d="M-5-54.4Q0-47 5-54.4" strokeWidth="2" />
      )}
      {limb([[-13.5, -46], ...p.aL], [10.4, 8.8], top)}
      {limb([[13.5, -46], ...p.aR], [10.4, 8.8], top)}
      <Hand from={p.aL[0]} to={p.aL[1]} />
      <Hand from={p.aR[0]} to={p.aR[1]} />
      <g transform={`translate(${hx} ${hy})`}>
        <path d="M0 11v7" strokeWidth="9" style={{ stroke: "#fff" }} />
        <circle cx="-11.4" cy="1.5" r="2.7" fill="#fff" strokeWidth="2" /><circle cx="11.4" cy="1.5" r="2.7" fill="#fff" strokeWidth="2" />
        <path d="M-11.2-2C-11.2-15 11.2-15 11.2-2C11.2 8 6.5 14.4 0 14.4C-6.5 14.4-11.2 8-11.2-2z" fill="#fff" strokeWidth="2.6" />
        <Hair kind={hair} />
        {beard && <path fill="currentColor" stroke="none" d="M-11.4 0C-11.6 13-6 15.4 0 15.4C6 15.4 11.6 13 11.4 0C9.6 7 4.6 8.4 0 8.4C-4.6 8.4-9.6 7-11.4 0z" />}
        <g strokeWidth="1.6"><path d="M-7.6-5q2.8-2.2 5.4-.2" /><path d="M7.6-5q-2.8-2.2-5.4-.2" /></g>
        <g fill="currentColor" stroke="none"><ellipse cx="-4.6" cy="-0.6" rx="1.5" ry="1.9" /><ellipse cx="4.6" cy="-0.6" rx="1.5" ry="1.9" /></g>
        {feminine && !beard && <path strokeWidth="1.3" d="M-6.6-2.2l-1.7-1.2M6.6-2.2l1.7-1.2" />}
        <path d="M0 1.6q2 3.6-.6 4.6" strokeWidth="1.4" />
        <path d={beard ? "M-3.2 10.2q3.2 2.4 6.4 0" : "M-3.6 8q3.6 3.2 7.2 0"} strokeWidth="1.7" style={beard ? { stroke: "#fff" } : undefined} />
        {glasses && <g strokeWidth="1.5"><circle cx="-4.6" cy="-0.6" r="4.4" /><circle cx="4.6" cy="-0.6" r="4.4" /><path d="M-0.2-0.8h0.4M-9-1l-2.4-.6M9-1l2.4-.6" /></g>}
      </g>
    </g>
  );
}

/* ---------- props ---------- */

const Blob = ({ n = 0 }: { n?: 0 | 1 | 2 }) => {
  const D = [
    "M52 192C32 120 92 50 180 44c82-6 150 30 168 98 16 62-26 122-94 136-88 18-190-4-202-86z",
    "M44 170C40 96 112 44 196 46c84 2 152 44 156 112 4 66-60 124-150 124S48 244 44 170z",
    "M70 214C30 150 70 70 150 52c90-20 188 10 202 86 12 66-34 138-120 146-70 6-126-30-162-70z",
  ];
  return <path d={D[n]} style={{ fill: PINK }} stroke="none" />;
};

const Ground = ({ x1 = 28, x2 = 372 }: { x1?: number; x2?: number }) => (
  <g><path d={`M${x1} ${GROUND}H${x2}`} strokeWidth="2.6" /><path d={`M${x1 + 40} ${GROUND + 7}h30M${x2 - 80} ${GROUND + 7}h22`} strokeWidth="2" /></g>
);

const Spark = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path strokeWidth="2.2" d={`M${x} ${y - 6 * s}v${12 * s}M${x - 6 * s} ${y}h${12 * s}`} />
);

const Talk = ({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} strokeWidth="2.2"><path d="M0 0l-7-5M2-7l-3-8M9-7l2-9" /></g>
);

const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path fill="#fff" strokeWidth="2.4" d="M-30 8c-12 0-14-16-2-18 0-12 18-16 24-6 8-10 26-4 24 8 12-2 16 14 4 16z" /></g>
);

const Sun = ({ x, y, r = 26 }: { x: number; y: number; r?: number }) => (
  <g><circle cx={x + 4} cy={y + 4} r={r} style={{ fill: RED }} stroke="none" /><circle cx={x} cy={y} r={r} /></g>
);

const Heart = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} style={{ fill: RED }} stroke="none" d="M0 9C-14 0-12-11-5-11c4 0 5 2 5 4 0-2 1-4 5-4 7 0 9 11-5 20z" />
);

function Bubble({ x, y, w = 62, h = 40, kind = "dots", tail = "l" }: { x: number; y: number; w?: number; h?: number; kind?: "dots" | "heart" | "q" | "bulb" | "lines" | "chart" | "coin"; tail?: "l" | "r" }) {
  const tx = tail === "l" ? -w / 2 + 12 : w / 2 - 12;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#fff" strokeWidth="2.6" d={`M${-w / 2 + 8} ${-h / 2}h${w - 16}a8 8 0 0 1 8 8v${h - 16}a8 8 0 0 1-8 8H${tx + (tail === "l" ? 16 : 0)}l${tail === "l" ? -8 : 8} 10v-10H${-w / 2 + 8}a8 8 0 0 1-8-8v${-(h - 16)}a8 8 0 0 1 8-8z`} />
      {kind === "dots" && <g fill="currentColor" stroke="none"><circle cx="-12" cy="0" r="2.6" /><circle cx="0" cy="0" r="2.6" /><circle cx="12" cy="0" r="2.6" /></g>}
      {kind === "heart" && <Heart x={0} y={-1} s={1.1} />}
      {kind === "q" && <path strokeWidth="3" d="M-5-6c0-7 10-7 10 0 0 5-5 5-5 10M0 11v.5" />}
      {kind === "lines" && <path strokeWidth="2.4" d="M-18-6h36M-18 1h26M-18 8h32" />}
      {kind === "bulb" && <g><circle cx="0" cy="-3" r="8" style={{ fill: RED }} stroke="none" /><path strokeWidth="2.4" d="M-4 6h8M-3 10h6" /></g>}
      {kind === "chart" && <path strokeWidth="3" d="M-16 8l9-9 7 6 14-14" />}
      {kind === "coin" && <g><circle r="9" style={{ fill: RED }} stroke="none" /><path strokeWidth="2.2" d="M-3-4q3-3 6 0M-3 4q3 3 6 0M0-6v12" stroke="#fff" /></g>}
    </g>
  );
}

function Stool({ x, y, w = 36, red = false }: { x: number; y: number; w?: number; red?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path strokeWidth="3.2" d={`M${-w / 2 + 6} 6L${-w / 2 - 1} 38M${w / 2 - 6} 6L${w / 2 + 1} 38M${-w / 2 + 3} 24H${w / 2 - 3}`} />
      <rect x={-w / 2} y="-2" width={w} height="9" rx="4.5" strokeWidth="2.8" style={{ fill: red ? RED : "#fff" }} />
    </g>
  );
}

const Cube = ({ x, y, w = 46, h = 38, red = false }: { x: number; y: number; w?: number; h?: number; red?: boolean }) => (
  <rect x={x - w / 2} y={y} width={w} height={h} rx="10" strokeWidth="2.8" style={{ fill: red ? RED : "#fff" }} />
);

const Table = ({ x, y, w = 150 }: { x: number; y: number; w?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y="0" width={w} height="9" rx="2" fill="#fff" strokeWidth="2.8" />
    <path strokeWidth="3.2" d={`M${-w / 2 + 12} 9V${GROUND - y}M${w / 2 - 12} 9V${GROUND - y}`} />
  </g>
);

const Mug = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path fill="#fff" strokeWidth="2.2" d="M-6-12h12v12a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z" /><path strokeWidth="2" d="M6-9c6 0 6 7 0 7M-2-16c-2-3 2-4 0-7" />
  </g>
);

const Laptop = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill="#fff" strokeWidth="2.6" d="M-17-22h34v22h-34z" /><circle cy="-11" r="3" style={{ fill: RED }} stroke="none" />
    <path fill="#fff" strokeWidth="2.6" d="M-23 0h46l-4 5h-38z" />
  </g>
);

const Plant = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill="#fff" strokeWidth="2.4" d="M0-34C-12-40-18-52-10-62C-2-56 2-46 0-34zM2-34C8-48 16-54 24-52C22-42 12-34 2-34zM-1-30C-10-34-22-34-26-28C-18-22-8-24-1-30z" />
    <path strokeWidth="2.4" d="M1-34V-24" />
    <path strokeWidth="2.6" style={{ fill: RED }} d="M-13-24h28l-4 24h-20z" />
  </g>
);

const Board = ({ x, y, w = 130, h = 92, children }: { x: number; y: number; w?: number; h?: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <path strokeWidth="3" d={`M${-w * 0.3} ${h / 2}L${-w * 0.42} ${GROUND - y}M${w * 0.3} ${h / 2}L${w * 0.42} ${GROUND - y}M0 ${h / 2}V${GROUND - y}`} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="4" fill="#fff" strokeWidth="3" />
    {children}
  </g>
);

const Frame = ({ x, y, w = 50, h = 62, children }: { x: number; y: number; w?: number; h?: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fff" strokeWidth="3" />
    <rect x={-w / 2 + 5} y={-h / 2 + 5} width={w - 10} height={h - 10} strokeWidth="1.6" />
    {children}
  </g>
);

const Paper = ({ x, y, rot = 0, s = 1 }: { x: number; y: number; rot?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path fill="#fff" strokeWidth="2.6" d="M-16-20h24l8 8v32h-32z" /><path strokeWidth="2" d="M8-20v8h8M-9-6h14M-9 1h18M-9 8h12" />
  </g>
);

const Coin = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="2.5" cy="2.5" r="10" style={{ fill: RED }} stroke="none" /><circle r="10" fill="#fff" /><path strokeWidth="2.2" d="M-3-4q3-3 6 0M-3 4q3 3 6 0M0-6v12" />
  </g>
);

const Door = ({ x, y, h = 132 }: { x: number; y: number; h?: number }) => {
  const w = h * 0.5;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="currentColor" d={`M${-w / 2 - 6} 0V${-h}a${w / 2 + 6} ${w / 2 + 6} 0 0 1 ${w + 12} 0V0z`} />
      <path stroke="none" style={{ fill: RED }} d={`M${-w / 2} 0V${-h}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0z`} />
      <path fill="#fff" strokeWidth="2.4" d={`M${-w / 2} 0V${-h}l${w * 0.5} 8V-8z`} />
    </g>
  );
};

const Building = ({ x, y, w = 140, h = 100 }: { x: number; y: number; w?: number; h?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path fill="#fff" strokeWidth="2.8" d={`M${-w / 2 - 8} ${-h + 16}L0 ${-h - 12}L${w / 2 + 8} ${-h + 16}z`} />
    <rect x={-w / 2} y={-h + 16} width={w} height="9" fill="#fff" strokeWidth="2.8" />
    {[0, 1, 2, 3, 4].map((i) => {
      const cx = -w / 2 + 12 + (i * (w - 24)) / 4;
      return <path key={i} fill="#fff" strokeWidth="2.6" d={`M${cx - 7} ${-h + 25}v${h - 33}h14v${-(h - 33)}`} />;
    })}
    <rect x={-w / 2 - 6} y="-8" width={w + 12} height="8" fill="currentColor" stroke="none" />
    <circle cx="0" cy={-h + 2} r="6" style={{ fill: RED }} stroke="none" />
  </g>
);

const Calendar = ({ x, y, w = 150, h = 118 }: { x: number; y: number; w?: number; h?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path strokeWidth="3" d={`M${-w * 0.3} ${h / 2}L${-w * 0.4} ${GROUND - y}M${w * 0.3} ${h / 2}L${w * 0.4} ${GROUND - y}`} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="5" fill="#fff" strokeWidth="3" />
    <path d={`M${-w / 2} ${-h / 2 + 22}H${w / 2}`} strokeWidth="2.6" />
    <rect x={-w / 2} y={-h / 2} width={w} height="22" rx="5" style={{ fill: RED }} strokeWidth="3" />
    <path strokeWidth="1.8" d={`M${-w / 2 + 6} ${-h / 2 + 46}H${w / 2 - 6}M${-w / 2 + 6} ${-h / 2 + 70}H${w / 2 - 6}M${-w / 2 + 6} ${-h / 2 + 94}H${w / 2 - 6}M${-w / 2 + 34} ${-h / 2 + 22}V${h / 2 - 6}M${-w / 2 + 62} ${-h / 2 + 22}V${h / 2 - 6}M${-w / 2 + 90} ${-h / 2 + 22}V${h / 2 - 6}M${-w / 2 + 118} ${-h / 2 + 22}V${h / 2 - 6}`} />
    <circle cx={-w / 2 + 48} cy={-h / 2 + 58} r="9" fill="none" strokeWidth="3" style={{ stroke: RED }} />
    <circle cx={-w / 2 + 104} cy={-h / 2 + 82} r="9" fill="none" strokeWidth="3" style={{ stroke: RED }} />
  </g>
);

const Bars = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="0" y="-14" width="12" height="14" fill="#fff" strokeWidth="2.4" /><rect x="16" y="-28" width="12" height="28" fill="#fff" strokeWidth="2.4" />
    <rect x="32" y="-44" width="12" height="44" style={{ fill: RED }} strokeWidth="2.4" />
  </g>
);

const Megaphone = ({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path style={{ fill: RED }} strokeWidth="2.6" d="M-10-8h10l22-12v40l-22-12h-10z" /><path strokeWidth="2.6" d="M-6 12l2 10h8l-2-10M30-8q8 8 0 16M36-14q14 14 0 28" />
  </g>
);

const Key = ({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r="10" style={{ fill: RED }} /><circle r="3.6" fill="#fff" strokeWidth="2" /><path strokeWidth="3" d="M10 0h26M28 0v8M35 0v6" />
  </g>
);

const Cabinet = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-26" y="-70" width="52" height="70" rx="3" fill="#fff" strokeWidth="3" />
    <path strokeWidth="2.6" d="M-26-35H26" /><path strokeWidth="3" d="M-8-52h16M-8-17h16" /><rect x="-26" y="-70" width="52" height="8" style={{ fill: RED }} strokeWidth="3" />
  </g>
);

const Toolbox = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path strokeWidth="3" d="M-12-34v-8h24v8" />
    <rect x="-30" y="-34" width="60" height="34" rx="4" style={{ fill: RED }} strokeWidth="3" /><path strokeWidth="2.4" d="M-30-18H30" /><rect x="-5" y="-22" width="10" height="9" fill="#fff" strokeWidth="2.2" />
  </g>
);

const Wrench = ({ x, y, rot = 0, s = 1 }: { x: number; y: number; rot?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path fill="#fff" strokeWidth="3" d="M-7-30a15 15 0 0 1 14 0l-4 11 4 6-11 4-11-4 4-6zM-4-14L-6 26a6 6 0 0 0 12 0L4-14" />
    <circle cx="0" cy="22" r="3" style={{ fill: RED }} stroke="none" />
  </g>
);

const Gear = ({ x, y, r = 14 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fff" strokeWidth="3" /><circle r={r * 0.4} style={{ fill: RED }} strokeWidth="2.4" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} strokeWidth="4" transform={`rotate(${a})`} d={`M0 ${-r - 1}v-4`} />)}
  </g>
);

const Pen = ({ x, y, rot = 0, s = 1 }: { x: number; y: number; rot?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path style={{ fill: RED }} strokeWidth="2.6" d="M-6-30h12l2 46-8 10-8-10z" /><path strokeWidth="2.4" d="M-8 16h16" fill="none" />
  </g>
);

const Puzzle = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path style={{ fill: RED }} stroke="none" transform="translate(4 4)" d="M-28-28h20a10 10 0 1 1 20 0h16v16a10 10 0 1 1 0 20v16h-56z" />
    <path fill="#fff" strokeWidth="2.8" d="M-28-28h20a10 10 0 1 1 20 0h16v16a10 10 0 1 1 0 20v16h-56z" />
  </g>
);

const Card = ({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x="-44" y="-28" width="88" height="56" rx="8" fill="#fff" strokeWidth="3" />
    <circle cx="-22" cy="-6" r="10" style={{ fill: RED }} stroke="none" /><path strokeWidth="2.4" d="M-4-10h36M-4 0h26M-30 16h58" />
  </g>
);

const Hill = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <path fill="#fff" strokeWidth="2.6" d={`M${x} ${y}q${w / 2} ${-h * 2} ${w} 0z`} />
);

const Flag = ({ x, y, h = 36 }: { x: number; y: number; h?: number }) => (
  <g><path strokeWidth="2.6" d={`M${x} ${y}v${-h}`} /><path style={{ fill: RED }} strokeWidth="2.4" d={`M${x} ${y - h}h22l-6 8 6 8h-22z`} /></g>
);

const Light = ({ x, y }: { x: number; y: number }) => (
  <g><path strokeWidth="1.8" d={`M${x} ${y - 6}v6`} /><path style={{ fill: RED }} stroke="none" d={`M${x - 4} ${y}h8l-1 8a3 3 0 0 1-6 0z`} /></g>
);

const Block = ({ x, y, w = 52, h = 40, rot = 0, red = false }: { x: number; y: number; w?: number; h?: number; rot?: number; red?: boolean }) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}><rect x={x} y={y} width={w} height={h} rx="3" strokeWidth="3" style={{ fill: red ? RED : "#fff" }} /></g>
);

const Stage = ({ x, y, w = 190 }: { x: number; y: number; w?: number }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-w / 2} y="0" width={w} height={GROUND - y} fill="#fff" strokeWidth="3" /><path strokeWidth="2" d={`M${-w / 2 + 14} 10h${w - 28}`} /></g>
);

const Mic = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-7" y="-12" width="14" height="22" rx="7" style={{ fill: RED }} strokeWidth="2.4" /><path strokeWidth="2.4" d="M-12 2a12 12 0 0 0 24 0M0 14v26M-9 40h18" />
  </g>
);

const Paperstack = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-24" y="-18" width="48" height="12" fill="#fff" strokeWidth="2.6" /><rect x="-22" y="-32" width="46" height="12" fill="#fff" strokeWidth="2.6" />
    <rect x="-24" y="-46" width="48" height="12" fill="#fff" strokeWidth="2.6" /><rect x="-20" y="-58" width="44" height="12" style={{ fill: RED }} strokeWidth="2.6" />
  </g>
);

const Wateringcan = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path fill="#fff" strokeWidth="2.6" d="M-14-14h22v18h-22zM8-8l16-12v8l-16 10z" /><path strokeWidth="2.4" d="M-14-10c-10-6-10 12 0 8M-4-14c-2-8 8-8 6 0" fill="none" />
    <path strokeWidth="2" d="M28-6l4 6M30-14l6 4M26 0l2 8" />
  </g>
);

/* ---------- scenes: 400 × 320 ---------- */

const SCENES = {
  /** About: two founders shake on it; a heart floats above. */
  story: (
    <>
      <Blob n={0} /><Ground /><Cloud x={70} y={74} s={0.9} /><Plant x={62} y={290} s={1.1} />
      <P x={152} y={229} pose="shake" top="w" bottom="k" hair="short" beard />
      <P x={238} y={229} pose="shake" flip top="r" bottom="w" hair="long" />
      <Bubble x={200} y={96} kind="heart" w={64} h={42} tail="l" /><Spark x={316} y={110} /><Spark x={344} y={176} s={0.8} />
    </>
  ),

  /** About panel: a crew stacks blocks into a wall, a flag on top. */
  builders: (
    <>
      <Blob n={2} /><Ground />
      <Block x={170} y={252} w={60} h={38} /><Block x={176} y={214} w={54} h={38} rot={-3} /><Block x={168} y={176} w={52} h={38} rot={3} />
      <Block x={178} y={138} w={46} h={38} red /><Flag x={201} y={138} h={34} />
      <P x={104} y={229} pose="point" top="r" bottom="k" hair="curly" beard />
      <P x={296} y={229} pose="wave" flip top="w" bottom="r" hair="bun" />
      <Spark x={52} y={140} /><Cloud x={338} y={96} s={0.8} />
    </>
  ),

  /** Events: a long table, three people mid-conversation, a string of lights above. */
  gathering: (
    <>
      <Blob n={1} /><Ground />
      <path d="M52 62Q200 108 348 62" strokeWidth="2" />
      {[84, 130, 176, 224, 270, 316].map((lx, i) => <Light key={lx} x={lx} y={[78, 90, 96, 96, 90, 78][i]} />)}
      <P x={200} y={210} s={0.9} pose="point" top="r" bottom="k" hair="wavy" />
      <Table x={200} y={246} w={196} />
      <P x={108} y={254} s={0.9} pose="sitCup" top="w" bottom="k" hair="short" beard />
      <P x={292} y={254} s={0.9} flip pose="sit" top="w" bottom="w" hair="curly" glasses />
      <Mug x={150} y={246} /><Mug x={252} y={246} /><Talk x={248} y={168} rot={20} />
    </>
  ),

  /** Founders directory: two founders linked by speech bubbles and a dotted line. */
  connect: (
    <>
      <Blob n={0} /><Ground />
      <Cube x={104} y={254} w={52} h={36} red /><Laptop x={150} y={236} s={0.9} />
      <P x={104} y={252} s={0.95} pose="sitType" top="w" bottom="k" hair="long" />
      <P x={298} y={229} pose="hold" flip top="r" bottom="w" hair="short" glasses beard />
      <Bubble x={118} y={110} kind="heart" tail="l" /><Bubble x={286} y={96} kind="dots" tail="r" />
      <path d="M150 112Q208 132 250 100" strokeWidth="3" strokeDasharray="1 9" /><Spark x={206} y={64} />
    </>
  ),

  /** Gallery: visitors in front of a wall of framed photos. */
  gallery: (
    <>
      <Blob n={1} /><Ground />
      <Frame x={118} y={116} w={58} h={72}><circle cx="4" cy="-8" r="9" style={{ fill: RED }} stroke="none" /><path strokeWidth="2.4" d="M-18 20l12-14 8 8 10-14 14 20" /></Frame>
      <Frame x={200} y={104} w={72} h={56}><path strokeWidth="2.4" d="M-26 14l14-16 10 10 12-14 18 20" /></Frame>
      <Frame x={282} y={118} w={54} h={70}><path strokeWidth="2.4" d="M-12 14l12-24 12 24z" fill="#fff" /><circle cx="0" cy="-16" r="6" style={{ fill: RED }} stroke="none" /></Frame>
      <P x={140} y={229} pose="point" top="w" bottom="r" hair="bun" />
      <P x={268} y={229} pose="hold" flip top="r" bottom="k" hair="short" beard />
    </>
  ),

  /** Partners: each side brings a piece; the puzzle is almost complete. */
  partners: (
    <>
      <Blob n={2} /><Ground /><Cloud x={70} y={70} s={0.8} /><Cloud x={340} y={64} s={0.8} />
      <Puzzle x={176} y={168} s={1.05} /><Puzzle x={228} y={168} s={1.05} flip />
      <P x={104} y={229} pose="present" top="w" bottom="k" hair="short" glasses />
      <P x={296} y={229} pose="present" flip top="r" bottom="w" hair="wavy" />
      <Spark x={200} y={104} /><Spark x={222} y={116} s={0.7} />
    </>
  ),

  /** Circles: a close huddle of peers, a red ring on the floor. */
  circle: (
    <>
      <Blob n={1} /><Ground />
      <ellipse cx="200" cy="284" rx="132" ry="14" fill="none" strokeWidth="3" style={{ stroke: RED }} strokeDasharray="3 8" />
      <P x={150} y={229} pose="hug" top="w" bottom="k" hair="curly" beard />
      <P x={250} y={229} pose="hug" flip top="w" bottom="r" hair="long" />
      <P x={200} y={236} s={0.88} pose="stand" top="r" bottom="k" hair="bun" glasses />
      <Bubble x={200} y={86} kind="dots" w={58} h={36} tail="l" /><Spark x={72} y={150} /><Spark x={334} y={150} />
    </>
  ),

  /** Membership: a founder with a key walks toward a red-lit door; a member card floats. */
  membership: (
    <>
      <Blob n={0} /><Ground /><Door x={314} y={290} h={150} />
      <Card x={116} y={96} rot={-8} />
      <P x={196} y={229} pose="walk" top="r" bottom="k" hair="wavy" />
      <Key x={236} y={210} rot={-14} /><Spark x={72} y={190} /><Cloud x={352} y={70} s={0.7} />
    </>
  ),

  /** Become a mentor: an experienced founder talks; a newer founder takes notes. */
  mentorGive: (
    <>
      <Blob n={2} /><Ground />
      <Stool x={116} y={254} w={36} /><Stool x={284} y={254} w={36} red />
      <P x={116} y={252} pose="sitPoint" top="k" bottom="k" hair="bald" beard glasses />
      <P x={284} y={252} flip pose="sitRead" top="w" bottom="r" hair="long" />
      <Paper x={252} y={216} rot={-10} s={0.8} />
      <Bubble x={150} y={102} kind="bulb" tail="l" /><Talk x={176} y={190} rot={10} /><Plant x={342} y={290} s={0.9} />
    </>
  ),

  /** Get a mentor: working through a problem on a laptop, a question mark overhead. */
  mentorGet: (
    <>
      <Blob n={0} /><Ground />
      <Table x={206} y={240} w={118} /><Laptop x={208} y={240} s={0.95} />
      <Stool x={118} y={254} w={36} />
      <P x={120} y={252} pose="sitType" top="w" bottom="k" hair="curly" />
      <P x={314} y={229} pose="wave" flip top="r" bottom="k" hair="short" beard />
      <Bubble x={124} y={110} kind="q" tail="l" w={52} h={44} /><Mug x={246} y={238} /><Spark x={248} y={86} />
    </>
  ),

  /** Programs: a calendar board, planning together. */
  programs: (
    <>
      <Blob n={1} /><Ground />
      <Calendar x={206} y={150} w={160} h={122} />
      <P x={80} y={229} pose="point" top="r" bottom="k" hair="bun" />
      <Stool x={330} y={254} w={34} /><P x={330} y={252} s={0.9} flip pose="sitCup" top="w" bottom="w" hair="short" beard />
      <Spark x={52} y={120} />
    </>
  ),

  /** Pitch ready: a founder presents a rising chart to two listeners. */
  pitch: (
    <>
      <Blob n={2} /><Ground />
      <Board x={290} y={150} w={132} h={96}><path strokeWidth="3.6" d="M-48 28l24-24 18 14 34-38" /><path style={{ fill: RED }} stroke="none" d="M30-26l10 3-3 10z" /></Board>
      <P x={200} y={229} pose="present" top="r" bottom="k" hair="wavy" />
      <Cube x={74} y={254} w={46} h={36} /><P x={74} y={252} s={0.9} pose="sitChin" top="w" bottom="k" hair="short" glasses />
      <Cube x={134} y={254} w={46} h={36} /><P x={132} y={252} s={0.9} pose="sit" top="w" bottom="r" hair="curly" beard />
      <Talk x={240} y={172} rot={20} />
    </>
  ),

  /** Government support: reading the fine print, building behind. */
  government: (
    <>
      <Blob n={0} /><Ground /><Building x={116} y={290} w={150} h={118} />
      <P x={262} y={229} pose="hold" flip top="w" bottom="k" hair="bun" />
      <Paper x={256} y={196} rot={-6} s={1.2} />
      <P x={338} y={229} s={0.9} pose="wave" flip top="r" bottom="w" hair="short" beard />
      <Cloud x={300} y={66} s={0.9} /><Spark x={206} y={110} />
    </>
  ),

  /** Circle Connect: two founders, two conversations, one warm introduction. */
  customer: (
    <>
      <Blob n={1} /><Ground />
      <P x={108} y={229} pose="present" top="w" bottom="k" hair="curly" glasses />
      <P x={292} y={229} pose="present" flip top="r" bottom="w" hair="long" />
      <Bubble x={150} y={104} kind="dots" tail="l" w={66} /><Bubble x={252} y={84} kind="heart" tail="r" w={66} />
      <Coin x={196} y={160} s={1} /><Coin x={214} y={188} s={0.8} /><Spark x={196} y={126} />
    </>
  ),

  /** Journey: a founder on a winding path toward a red sun; milestones along the way. */
  journey: (
    <>
      <Blob n={2} />
      <Sun x={318} y={78} r={30} />
      <Hill x={20} y={290} w={230} h={90} /><Hill x={170} y={290} w={210} h={72} />
      <path d="M60 288C110 270 150 280 180 252S250 226 258 200S246 164 300 150" strokeWidth="3" strokeDasharray="2 10" />
      <Flag x={92} y={278} h={30} /><Flag x={246} y={222} h={32} />
      <P x={176} y={196} s={0.74} pose="walk" top="r" bottom="k" hair="short" />
      <Ground /><Cloud x={84} y={70} s={0.9} /><Spark x={50} y={150} />
    </>
  ),

  /** Growth: watering a young plant that grows coins; a laptop shows the trend. */
  growth: (
    <>
      <Blob n={0} /><Ground />
      <path strokeWidth="9" style={{ stroke: "currentColor" }} d="M214 290V200M214 230l-28-26M214 214l26-24" />
      <circle cx="214" cy="164" r="48" fill="#fff" strokeWidth="3" />
      <Coin x={196} y={156} s={1.1} /><Coin x={232} y={146} s={1.1} /><Coin x={214} y={184} s={1} />
      <P x={106} y={229} pose="point" top="w" bottom="k" hair="wavy" />
      <Wateringcan x={158} y={196} />
      <Cube x={318} y={254} w={48} h={36} /><P x={318} y={252} s={0.9} flip pose="sitType" top="r" bottom="k" hair="short" beard />
      <Laptop x={282} y={238} s={0.8} /><Bars x={344} y={226} />
    </>
  ),

  /** Speaker: a talk on a small stage, listeners in the foreground. */
  speaker: (
    <>
      <Blob n={1} />
      <Stage x={200} y={236} w={196} /><Mic x={252} y={190} s={1.1} />
      <P x={196} y={172} s={0.9} pose="present" top="r" bottom="k" hair="long" />
      <g transform="translate(0 0)"><circle cx="86" cy="278" r="15" fill="#fff" strokeWidth="2.6" /><path fill="currentColor" stroke="none" d="M72 276C70 258 100 258 100 276C96 270 78 270 72 276z" /><path fill="#fff" strokeWidth="2.6" d="M60 316c0-24 12-34 26-34s26 10 26 34z" /></g>
      <g><circle cx="314" cy="280" r="15" fill="#fff" strokeWidth="2.6" /><path fill="currentColor" stroke="none" d="M298 280c-2-22 30-22 30 0c-4-8-22-8-30 0z" /><path style={{ fill: RED }} strokeWidth="2.6" d="M288 320c0-24 12-34 26-34s26 10 26 34z" /></g>
      <Spark x={60} y={150} /><Spark x={344} y={150} s={0.8} />
    </>
  ),

  /** News: one reads the paper, one reads the phone, both talking about it. */
  news: (
    <>
      <Blob n={2} /><Ground />
      <Cube x={116} y={254} w={50} h={36} />
      <P x={116} y={252} pose="sitRead" top="w" bottom="k" hair="curly" beard />
      <g transform="translate(150 196) rotate(-6)"><rect x="-4" y="-30" width="50" height="62" fill="#fff" strokeWidth="2.8" /><rect x="0" y="-26" width="42" height="12" style={{ fill: RED }} stroke="none" /><path strokeWidth="2" d="M2-8h38M2-1h38M2 6h26M2 13h38M2 20h30" /></g>
      <P x={282} y={229} flip pose="point" top="r" bottom="w" hair="bun" glasses />
      <Megaphone x={330} y={118} rot={-10} /><Bubble x={232} y={96} kind="lines" tail="l" />
    </>
  ),

  /** Documents/templates: carrying a stack, filing the rest. */
  documents: (
    <>
      <Blob n={0} /><Ground /><Cabinet x={330} y={290} />
      <P x={170} y={229} pose="hold" top="r" bottom="k" hair="wavy" />
      <Paper x={170} y={204} rot={-4} s={1.1} /><Paperstack x={84} y={290} />
      <Stool x={256} y={254} w={34} /><P x={256} y={252} s={0.92} flip pose="sitRead" top="w" bottom="k" hair="short" beard glasses />
      <Paper x={86} y={128} rot={-10} s={0.9} /><Paper x={352} y={150} rot={8} s={0.7} /><Spark x={206} y={104} />
    </>
  ),

  /** Tools: a founder with a big wrench and a toolbox, gears turning. */
  tools: (
    <>
      <Blob n={1} /><Ground />
      <Gear x={92} y={118} r={20} /><Gear x={130} y={96} r={12} />
      <P x={206} y={229} pose="stand" top="w" bottom="r" hair="short" beard />
      <Wrench x={252} y={236} rot={8} s={1.6} />
      <Toolbox x={318} y={290} /><Cube x={108} y={254} w={48} h={36} red /><P x={108} y={252} s={0.9} pose="sitType" top="r" bottom="k" hair="long" />
      <Laptop x={154} y={236} s={0.8} /><Spark x={330} y={140} />
    </>
  ),

  /** Writing/blogs: typing on a pouf while pages drift up into the air. */
  writing: (
    <>
      <Blob n={2} /><Ground />
      <Cube x={180} y={254} w={64} h={36} red /><Laptop x={236} y={236} s={0.95} />
      <P x={178} y={252} pose="sitType" top="w" bottom="k" hair="wavy" />
      <Paper x={110} y={122} rot={-12} s={1.3} /><Paper x={186} y={86} rot={8} s={1} /><Paper x={290} y={110} rot={-6} s={0.9} />
      <Pen x={332} y={206} rot={20} s={1.2} /><Plant x={70} y={290} s={1.2} />
    </>
  ),

  /** Conversation: two founders talking on stools, a small table between them. */
  conversation: (
    <>
      <Blob n={0} /><Ground />
      <Stool x={116} y={254} w={36} /><Stool x={284} y={254} w={36} red />
      <P x={116} y={252} pose="sitPoint" top="r" bottom="k" hair="curly" glasses />
      <P x={284} y={252} flip pose="sitChin" top="w" bottom="w" hair="long" />
      <Table x={200} y={246} w={70} /><Mug x={190} y={246} /><Mug x={214} y={246} />
      <Bubble x={118} y={92} kind="dots" tail="l" /><Bubble x={286} y={104} kind="lines" tail="r" /><Talk x={160} y={200} rot={10} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type SurrealName = keyof typeof SCENES;

export default function SurrealArt({ name, className = "" }: { name: SurrealName; className?: string }) {
  return (
    <svg className={`surreal ${className}`.trim()} viewBox="0 0 400 320" role="presentation" aria-hidden="true" focusable="false">
      <defs>
        <filter id="surreal-ink" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter="url(#surreal-ink)" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <g transform="translate(200 292) scale(1.14) translate(-200 -292)">{SCENES[name]}</g>
      </g>
    </svg>
  );
}

export const SURREAL_NAMES = Object.keys(SCENES) as SurrealName[];
