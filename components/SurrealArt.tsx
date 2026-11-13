// Original surreal ink illustrations for the Circle. Drawn for this site (not from any
// illustration pack): a quiet black-ink line, one spot of red, TV-headed founders,
// floating islands and stairs that lead somewhere unexpected.
//
// Colours follow CSS: ink = currentColor, red = --illo-accent (falls back to --red),
// paper = #fff. Decorative only, so hidden from assistive tech.
import type { ReactNode } from "react";

/* ---------- small building blocks ---------- */

type Pt = [number, number];

/** A TV-headed founder. Origin is the centre of the head. Total height about 104 units with legs. */
function TV({
  x, y, s = 1, face = "smile", screen = "w", legs = false, armL, armR, flip = false,
}: {
  x: number; y: number; s?: number; face?: "smile" | "heart" | "question" | "chart" | "dots" | "star" | "eye" | "blank";
  screen?: "w" | "r"; legs?: boolean; armL?: Pt; armR?: Pt; flip?: boolean;
}) {
  const ink = screen === "r" ? "#fff" : "currentColor";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {legs && (
        <g strokeWidth="9" className="ink-solid">
          <path d="M-9 66 L-11 98" /><path d="M9 66 L11 98" />
          <path d="M-11 99 h-9" strokeWidth="6" /><path d="M11 99 h9" strokeWidth="6" />
        </g>
      )}
      {armL && <path className="ink-solid" strokeWidth="8" d={`M-21 42 Q${(-21 + armL[0]) / 2 - 6} ${(42 + armL[1]) / 2 + 8} ${armL[0]} ${armL[1]}`} />}
      {armR && <path className="ink-solid" strokeWidth="8" d={`M21 42 Q${(21 + armR[0]) / 2 + 6} ${(42 + armR[1]) / 2 + 8} ${armR[0]} ${armR[1]}`} />}
      {armL && <circle className="w" cx={armL[0]} cy={armL[1]} r="5.5" />}
      {armR && <circle className="w" cx={armR[0]} cy={armR[1]} r="5.5" />}
      <path className="k" d="M-25 70C-25 44-14 32 0 32S25 44 25 70z" />
      <path className="w" d="M-7 33L0 46l7-13z" />
      <rect className="k" x="-5" y="22" width="10" height="11" stroke="none" />
      <path d="M-9-22L-19-39M9-22L3-39" strokeWidth="2.6" />
      <circle className="k" cx="-19" cy="-39" r="2.6" stroke="none" /><circle className="k" cx="3" cy="-39" r="2.6" stroke="none" />
      <rect className="w" x="-29" y="-23" width="58" height="46" rx="11" />
      <rect className={screen} x="-22" y="-16" width="44" height="32" rx="7" strokeWidth="2.2" />
      {face === "smile" && <g stroke={ink} strokeWidth="2.6"><circle cx="-8" cy="-4" r="1.6" className="face" /><circle cx="8" cy="-4" r="1.6" className="face" /><path d="M-8 5q8 7 16 0" /></g>}
      {face === "heart" && <path className="r" stroke="none" d="M0 9C-14 0-12-11-5-11c4 0 5 2 5 4 0-2 1-4 5-4 7 0 9 11-5 20z" />}
      {face === "question" && <path stroke={ink} strokeWidth="3" d="M-5-8c0-6 10-6 10 0 0 5-5 5-5 10M0 8.5v.5" />}
      {face === "chart" && <path stroke={ink} strokeWidth="2.8" d="M-14 8l8-8 6 5 12-14" />}
      {face === "dots" && <g className="face"><circle cx="-10" cy="0" r="2.4" /><circle cx="0" cy="0" r="2.4" /><circle cx="10" cy="0" r="2.4" /></g>}
      {face === "star" && <path stroke={ink} strokeWidth="2.6" d="M0-11v22M-11 0h22M-8-8l16 16M8-8l-16 16" />}
      {face === "eye" && <g><path stroke={ink} strokeWidth="2.4" d="M-15 0Q0-13 15 0Q0 13-15 0z" /><circle className="face" cx="0" cy="0" r="4" /></g>}
    </g>
  );
}

/** A floating rock. Origin is the centre of its top surface. */
function Island({ x, y, w = 160, tree = false }: { x: number; y: number; w?: number; tree?: boolean }) {
  const h = Math.min(w * 0.3, 60);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="w" d={`M${-w / 2} 0C${-w / 2} ${h * 0.2} ${-w * 0.38} ${h * 0.3} ${-w * 0.3} ${h * 0.45}C${-w * 0.2} ${h * 0.7} ${-w * 0.1} ${h * 0.9} 2 ${h}C${w * 0.1} ${h * 0.88} ${w * 0.2} ${h * 0.68} ${w * 0.3} ${h * 0.5}C${w * 0.4} ${h * 0.3} ${w / 2} ${h * 0.2} ${w / 2} 0z`} />
      <ellipse className="w" cx="0" cy="0" rx={w / 2} ry="8" />
      <path strokeWidth="2" d={`M${-w * 0.2} ${h * 0.5}l-4 ${h * 0.3}M${-w * 0.02} ${h * 0.55}l-3 ${h * 0.34}M${w * 0.14} ${h * 0.5}l-2 ${h * 0.24}`} />
      <path strokeWidth="2.4" d={`M${-w * 0.34} -2l-3-9M${-w * 0.34} -2l3-8M${w * 0.3} -3l-2-8M${w * 0.3} -3l4-7`} />
      {tree && <Tree x={w * 0.28} y={-3} s={0.9} />}
    </g>
  );
}

/** A red disc printed slightly off its ink outline: the signature spot colour. */
function Sun({ x, y, r = 30 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle className="r" cx={x + 5} cy={y + 5} r={r} stroke="none" />
      <circle cx={x} cy={y} r={r} />
    </g>
  );
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="w" strokeWidth="2.6" d="M-30 8c-12 0-14-16-2-18 0-12 18-16 24-6 8-10 26-4 24 8 12-2 16 14 4 16z" />
    </g>
  );
}

function Spark({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <path strokeWidth="2.4" d={`M${x} ${y - 7 * s}v${14 * s}M${x - 7 * s} ${y}h${14 * s}`} />;
}

function Bird({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <path strokeWidth="2.4" d={`M${x - 9 * s} ${y}q${4.5 * s}-${8 * s} ${9 * s} 0q${4.5 * s}-${8 * s} ${9 * s} 0`} />;
}

function Balloon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse className="r" cx="3" cy="3" rx="13" ry="16" stroke="none" />
      <ellipse cx="0" cy="0" rx="13" ry="16" />
      <path d="M-3 16l3 4 3-4zM0 20c-4 10 5 16 0 28" strokeWidth="2" />
    </g>
  );
}

/** Stairs climbing to the right: `n` blocks of width dw and rise dh, origin bottom-left. */
function Stairs({ x, y, n = 5, dw = 22, dh = 16, dir = 1 }: { x: number; y: number; n?: number; dw?: number; dh?: number; dir?: 1 | -1 }) {
  let d = `M0 0`;
  for (let i = 0; i < n; i++) d += `v${-dh}h${dw}`;
  d += `v${dh * 1.2}`;
  for (let i = 0; i < n; i++) d += `l${-dw} ${dh * 0.6}`; // underside sawtooth
  d += "z";
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <path className="w" d={d} />
      {Array.from({ length: n }).map((_, i) => (
        <path key={i} className="ink-solid" strokeWidth="3.4" d={`M${i * dw} ${-(i + 1) * dh}h${dw}`} />
      ))}
    </g>
  );
}

function Door({ x, y, h = 78, open = true }: { x: number; y: number; h?: number; open?: boolean }) {
  const w = h * 0.55;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="k" d={`M${-w / 2 - 5} 0V${-h}a${w / 2 + 5} ${w / 2 + 5} 0 0 1 ${w + 10} 0V0z`} />
      <path className={open ? "r" : "w"} stroke="none" d={`M${-w / 2} 0V${-h}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0z`} />
      {open && <path className="w" d={`M${-w / 2} 0V${-h}l${w * 0.55} 6V-6z`} strokeWidth="2.4" />}
      <circle className="k" cx={w * 0.34} cy={-h * 0.45} r="2.4" stroke="none" />
    </g>
  );
}

function Ladder({ x, y, h = 90 }: { x: number; y: number; h?: number }) {
  const rungs = Math.floor(h / 14);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0V${-h}M16 0V${-h}`} strokeWidth="3" />
      {Array.from({ length: rungs }).map((_, i) => <path key={i} strokeWidth="2.4" d={`M0 ${-8 - i * 14}h16`} />)}
    </g>
  );
}

function Frame({ x, y, w = 50, h = 62, inner, rot = 0 }: { x: number; y: number; w?: number; h?: number; inner?: ReactNode; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect className="w" x={-w / 2} y={-h / 2} width={w} height={h} strokeWidth="3.4" />
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} strokeWidth="1.8" fill="none" />
      {inner}
    </g>
  );
}

function Table({ x, y, w = 150 }: { x: number; y: number; w?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="w" d={`M${-w / 2} 0h${w}v8h${-w}z`} />
      <path className="ink-solid" strokeWidth="4" d={`M${-w / 2 + 12} 8v30M${w / 2 - 12} 8v30`} />
    </g>
  );
}

function Mug({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="w" strokeWidth="2.4" d="M-6-12h12v12a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z" />
      <path strokeWidth="2.2" d="M6-9c6 0 6 7 0 7M-2-16c-2-3 2-4 0-7" />
    </g>
  );
}

function Paper({ x, y, rot = 0, s = 1 }: { x: number; y: number; rot?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path className="w" strokeWidth="2.6" d="M-16-20h24l8 8v32h-32z" /><path strokeWidth="2" d="M8-20v8h8M-9-6h14M-9 1h18M-9 8h12" />
    </g>
  );
}

function Plane({ x, y, rot = -20, s = 1 }: { x: number; y: number; rot?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path className="r" stroke="none" d="M-24 -4 L28 -14 L-4 16 z" transform="translate(3 3)" />
      <path className="w" strokeWidth="2.6" d="M-24 -4 L28 -14 L-4 16 z" /><path strokeWidth="2.2" d="M28 -14L-8 5l2 10" />
    </g>
  );
}

function Coin({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle className="r" cx="2.5" cy="2.5" r="10" stroke="none" /><circle cx="0" cy="0" r="10" /><path strokeWidth="2.2" d="M-3-4q3-3 6 0M-3 4q3 3 6 0M0-6v12" />
    </g>
  );
}

function Mic({ x, y, s = 1, rot = 0 }: { x: number; y: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect className="r" x="-9" y="-14" width="18" height="28" rx="9" /><path strokeWidth="2.2" d="M-9-3h18M-9 3h18" />
      <path d="M-15 4a15 15 0 0 0 30 0M0 19v14M-9 33h18" />
    </g>
  );
}

function Wrench({ x, y, rot = 0, s = 1 }: { x: number; y: number; rot?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path className="w" strokeWidth="3" d="M-6-30a14 14 0 0 1 12 0l-3 10 3 6-9 4-9-4 3-6zM-4-14L-6 28a6 6 0 0 0 12 0L4-14" />
    </g>
  );
}

function Key({ x, y, rot = 0, s = 1 }: { x: number; y: number; rot?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <circle className="r" cx="0" cy="0" r="12" /><circle className="w" cx="0" cy="0" r="4.5" strokeWidth="2.2" />
      <path d="M12 0h34M36 0v10M44 0v8" strokeWidth="3.4" />
    </g>
  );
}

function Hill({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <path className="w" d={`M${x} ${y}q${w / 2} ${-h * 2} ${w} 0z`} />;
}

function Lamp({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-40v32" strokeWidth="2.2" /><path className="r" strokeWidth="2.6" d="M-11 0l5-12h12l5 12z" />
      <path strokeWidth="2" d="M-6 6l-4 8M0 8v10M6 6l4 8" />
    </g>
  );
}

function Building({ x, y, w = 110, h = 74 }: { x: number; y: number; w?: number; h?: number }) {
  const cols = 5;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="w" d={`M${-w / 2 - 8} -${h - 14}L0 -${h + 14}L${w / 2 + 8} -${h - 14}z`} />
      <rect className="w" x={-w / 2} y={-h + 14} width={w} height="9" />
      {Array.from({ length: cols }).map((_, i) => {
        const cx = -w / 2 + 10 + (i * (w - 20)) / (cols - 1);
        return <path key={i} className="w" strokeWidth="2.6" d={`M${cx - 6} ${-h + 23}v${h - 30}h12v${-(h - 30)}`} />;
      })}
      <rect className="k" x={-w / 2 - 6} y="-7" width={w + 12} height="7" stroke="none" />
    </g>
  );
}

function Eye({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="w" strokeWidth="3" d="M-34 0Q0-30 34 0Q0 30-34 0z" />
      <circle className="r" cx="2.5" cy="2.5" r="13" stroke="none" /><circle cx="0" cy="0" r="13" /><circle className="k" cx="0" cy="0" r="5" stroke="none" />
    </g>
  );
}

function Book({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="w" d="M-46 -2C-30-10-14-10 0-2V-4C14-12 30-12 46-4V18C30 10 14 10 0 18C-14 10-30 10-46 18z" />
      <path strokeWidth="2" d="M0-2V18M-38 4q16-4 30 0M-38 10q16-4 30 0M8 4q14-4 30 0M8 10q14-4 30 0" />
    </g>
  );
}

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="k" stroke="none" d="M-4 0C-3-14-5-26-6-40h12C5-26 3-14 4 0z" />
      <path className="w" strokeWidth="3" d="M-30-44c-14-4-12-26 4-26 2-14 24-16 30-4 12-8 28 4 22 18 12 4 8 22-6 22-6 8-20 8-26 2-8 4-18 2-24-4z" />
      <path strokeWidth="2" d="M-12-52q6-6 12 0M6-44q6-5 12 0M-4-62q5-3 9 1" />
    </g>
  );
}

function Trail({ d }: { d: string }) {
  return <path d={d} strokeDasharray="1 8" strokeWidth="3.2" />;
}

/* ---------- scenes: 400 × 320 ---------- */

const SCENES = {
  /** About: a founder climbs stairs that rise out of an open book towards a red moon. */
  story: (
    <>
      <Sun x={292} y={84} r={36} />
      <Cloud x={92} y={62} s={0.9} /><Bird x={176} y={44} /><Bird x={196} y={56} s={0.7} />
      <Island x={200} y={238} w={286} />
      <Book x={156} y={226} s={1.25} />
      <Stairs x={198} y={226} n={6} dw={19} dh={15} />
      <TV x={297} y={120} s={0.78} face="heart" legs armR={[44, 30]} />
      <Tree x={92} y={236} s={0.9} />
      <Spark x={52} y={140} /><Spark x={352} y={190} s={0.8} />
    </>
  ),

  /** Events: a long table floating among clouds, three guests, a lamp and a balloon. */
  gathering: (
    <>
      <Cloud x={70} y={70} s={0.9} /><Cloud x={338} y={126} s={0.8} /><Bird x={314} y={52} s={0.9} />
      <Island x={200} y={232} w={300} />
      <Lamp x={200} y={104} /><path d="M120 62Q200 100 280 62" strokeWidth="2" strokeDasharray="1 7" />
      <TV x={130} y={156} s={0.74} face="smile" />
      <TV x={200} y={142} s={0.8} face="heart" screen="r" />
      <TV x={270} y={156} s={0.74} face="dots" />
      <Table x={200} y={206} w={190} />
      <Mug x={150} y={204} /><Mug x={252} y={204} />
      <Balloon x={338} y={168} s={0.95} />
      <Spark x={60} y={166} />
    </>
  ),

  /** Founders: two islands, two TV heads and a drooping string between two cups. */
  connect: (
    <>
      <Sun x={200} y={64} r={26} />
      <Island x={90} y={238} w={150} />
      <Island x={312} y={196} w={140} />
      <TV x={86} y={134} s={0.82} face="smile" legs armR={[34, 66]} />
      <TV x={314} y={96} s={0.82} face="heart" legs armL={[-34, 66]} flip={false} />
      <path d="M118 188Q200 250 282 154" strokeWidth="3" strokeDasharray="0.1 9" />
      <circle className="w" cx="122" cy="186" r="7" /><circle className="w" cx="282" cy="152" r="7" />
      <Cloud x={196} y={238} s={0.7} /><Bird x={160} y={110} s={0.8} /><Spark x={44} y={74} /><Spark x={368} y={60} s={0.8} />
    </>
  ),

  /** Gallery: an enormous eye watching framed windows drift past. */
  gallery: (
    <>
      <Cloud x={72} y={246} s={1} /><Cloud x={330} y={246} s={0.9} />
      <Eye x={200} y={150} s={2.2} />
      <Frame x={74} y={86} w={54} h={68} rot={-8} inner={<><circle className="r" cx="3" cy="-6" r="9" stroke="none" /><path d="M-14 14l9-9 7 6 9-11 7 12" strokeWidth="2.4" /></>} />
      <Frame x={334} y={92} w={58} h={48} rot={7} inner={<path d="M-18 6l9-9 7 6 9-11 9 14" strokeWidth="2.4" />} />
      <Frame x={316} y={212} w={44} h={56} rot={-5} inner={<circle className="r" cx="2" cy="2" r="8" stroke="none" />} />
      <Frame x={88} y={206} w={42} h={52} rot={9} inner={<path d="M-10 8l8-14 8 14z" className="w" strokeWidth="2.2" />} />
      <Spark x={200} y={30} /><Spark x={38} y={150} s={0.8} />
    </>
  ),

  /** Partners: two islands, a TV head on each, a red puzzle piece passed between them. */
  partners: (
    <>
      <Cloud x={200} y={60} s={1.1} /><Bird x={110} y={96} /><Bird x={296} y={90} s={0.8} />
      <Island x={96} y={236} w={156} />
      <Island x={304} y={236} w={156} />
      <TV x={92} y={130} s={0.82} face="smile" legs armR={[56, 48]} />
      <TV x={308} y={130} s={0.82} face="smile" screen="r" legs armL={[-56, 48]} />
      <path className="r" d="M184 142h12a8 8 0 1 1 16 0h12v12a8 8 0 1 1 0 16v12h-40v-12a8 8 0 1 0 0-16z" transform="translate(4 4)" stroke="none" />
      <path className="w" d="M184 142h12a8 8 0 1 1 16 0h12v12a8 8 0 1 1 0 16v12h-40v-12a8 8 0 1 0 0-16z" />
      <Spark x={196} y={106} /><Spark x={218} y={118} s={0.7} />
    </>
  ),

  /** Circles: a ring of TV heads around a red sun on a round floating plate. */
  circle: (
    <>
      <Cloud x={62} y={60} s={0.9} /><Cloud x={346} y={76} s={0.8} />
      <ellipse className="w" cx="200" cy="232" rx="150" ry="26" /><path className="w" d="M52 232C60 270 140 290 200 292s140-22 148-60c-12 22-80 30-148 30S64 254 52 232z" />
      <Sun x={200} y={170} r={30} />
      <TV x={92} y={152} s={0.62} face="smile" />
      <TV x={200} y={86} s={0.62} face="heart" screen="r" />
      <TV x={308} y={152} s={0.62} face="dots" />
      <path d="M118 120Q160 90 164 92M236 92Q280 98 288 118M96 200Q200 270 304 200" strokeDasharray="1 8" strokeWidth="3" />
      <Spark x={44} y={176} /><Spark x={362} y={196} s={0.8} /><Bird x={236} y={40} s={0.8} />
    </>
  ),

  /** Membership: a standing door with a red room inside and a giant key at its foot. */
  membership: (
    <>
      <Cloud x={84} y={80} s={1} /><Cloud x={332} y={64} s={0.8} />
      <Island x={200} y={252} w={290} />
      <Door x={206} y={246} h={152} />
      <TV x={92} y={156} s={0.76} face="smile" legs armR={[40, 56]} />
      <Key x={290} y={232} rot={-12} s={1.1} />
      <path d="M130 120Q150 100 170 112" strokeDasharray="1 8" strokeWidth="3" />
      <Spark x={316} y={110} /><Bird x={282} y={56} s={0.8} />
    </>
  ),

  /** Become a mentor: a tall founder on a stack of stairs lowers a lamp to someone below. */
  mentorGive: (
    <>
      <Cloud x={322} y={72} s={0.9} /><Bird x={104} y={60} s={0.8} />
      <Island x={110} y={150} w={140} />
      <Island x={290} y={250} w={190} />
      <TV x={108} y={44} s={0.76} face="star" legs armR={[50, 60]} />
      <path d="M150 90Q196 130 208 186" strokeWidth="2.2" />
      <Lamp x={206} y={220} />
      <TV x={300} y={156} s={0.5} face="smile" screen="r" legs armL={[-26, 84]} />
      <Spark x={44} y={226} /><Spark x={366} y={164} s={0.8} />
    </>
  ),

  /** Get a mentor: a small questioning founder at the foot of a ladder that rises into clouds. */
  mentorGet: (
    <>
      <Sun x={314} y={80} r={28} />
      <Cloud x={92} y={72} s={1} /><Cloud x={290} y={168} s={1.1} /><Cloud x={200} y={120} s={0.7} />
      <Island x={140} y={262} w={230} tree />
      <Ladder x={254} y={236} h={152} />
      <TV x={118} y={160} s={0.78} face="question" legs armR={[42, 76]} />
      <path d="M154 98c8-12 24-12 26 0" strokeWidth="2.2" strokeDasharray="1 7" />
      <Bird x={196} y={62} s={0.8} /><Spark x={50} y={140} />
    </>
  ),

  /** Programs: stacked floating steps, each with a red flag, and a founder on the first. */
  programs: (
    <>
      <Cloud x={72} y={72} s={0.9} /><Cloud x={338} y={256} s={0.8} /><Bird x={230} y={46} s={0.9} />
      <Island x={96} y={258} w={130} />
      <Island x={200} y={198} w={110} />
      <Island x={298} y={138} w={96} />
      <Island x={350} y={78} w={64} />
      <TV x={92} y={152} s={0.7} face="smile" legs armR={[34, 52]} />
      {[[200, 198], [298, 138], [350, 78]].map(([fx, fy], i) => (
        <g key={i}><path d={`M${fx} ${fy - 2}v-34`} strokeWidth="2.6" /><path className="r" d={`M${fx} ${fy - 36}h22l-6 8 6 8h-22z`} strokeWidth="2.4" /></g>
      ))}
      <Spark x={48} y={186} />
    </>
  ),

  /** Pitch ready: a founder presenting a rising chart on a floating stage; a paper plane takes off. */
  pitch: (
    <>
      <Cloud x={88} y={66} s={0.9} /><Cloud x={338} y={206} s={0.8} />
      <Island x={200} y={252} w={290} />
      <Frame x={252} y={150} w={110} h={78} inner={<><path d="M-34 20l16-16 14 10 28-30" strokeWidth="3.2" /><path className="r" stroke="none" d="M22-14l9 3-3 9z" /></>} />
      <path className="ink-solid" strokeWidth="4" d="M236 190l-8 56M268 190l8 56" />
      <TV x={120} y={140} s={0.86} face="chart" legs armR={[64, 20]} />
      <Plane x={318} y={66} rot={-18} s={1.1} /><Trail d="M276 112Q300 96 304 88" />
      <Spark x={56} y={190} />
    </>
  ),

  /** Government support: a pillared hall floating in the sky, a stamp, and a ladder of paper. */
  government: (
    <>
      <Cloud x={70} y={80} s={0.9} /><Cloud x={338} y={90} s={0.9} /><Bird x={316} y={40} s={0.8} />
      <Island x={200} y={238} w={280} />
      <Building x={200} y={232} w={160} h={112} />
      <TV x={90} y={160} s={0.62} face="smile" legs armR={[32, 52]} />
      <Paper x={318} y={196} rot={10} /><Paper x={346} y={160} rot={-8} s={0.8} />
      <circle className="r" cx="203" cy="123" r="9" stroke="none" /><circle cx="200" cy="120" r="9" />
      <Spark x={52} y={96} />
    </>
  ),

  /** Circle Connect: a founder angling for red speech coins out of a cloud sea. */
  customer: (
    <>
      <Cloud x={92} y={252} s={1.4} /><Cloud x={210} y={268} s={1.5} /><Cloud x={318} y={248} s={1.3} />
      <Island x={110} y={160} w={150} />
      <TV x={104} y={58} s={0.76} face="smile" legs armR={[58, 34]} />
      <path d="M148 86Q232 96 262 154" strokeWidth="2.2" />
      <Coin x={262} y={160} s={1.1} />
      <Coin x={316} y={110} s={0.9} /><Coin x={344} y={186} s={0.75} />
      <path className="w" strokeWidth="2.6" d="M286 44h60a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-36l-12 10v-10h-12a8 8 0 0 1-8-8V52a8 8 0 0 1 8-8z" /><g className="k"><circle cx="302" cy="63" r="2.8" /><circle cx="316" cy="63" r="2.8" /><circle cx="330" cy="63" r="2.8" /></g>
      <Spark x={52} y={220} />
    </>
  ),

  /** Journey: steps climbing a dotted path to a red sun; a founder stands part-way. */
  journey: (
    <>
      <Sun x={318} y={74} r={32} />
      <Cloud x={84} y={78} s={0.9} /><Bird x={190} y={52} />
      <Island x={200} y={262} w={320} />
      <Stairs x={70} y={250} n={8} dw={24} dh={15} />
      <TV x={150} y={134} s={0.68} face="smile" legs armR={[34, 52]} />
      {[[142, 240], [214, 210]].map(([fx, fy], i) => (
        <g key={i}><path d={`M${fx} ${fy}v-26`} strokeWidth="2.4" /><path className="r" d={`M${fx} ${fy - 26}h16l-5 6 5 6h-16z`} strokeWidth="2.2" /></g>
      ))}
      <Spark x={44} y={138} s={0.8} />
    </>
  ),

  /** Growth (funding): a tree that grows coins. */
  growth: (
    <>
      <Cloud x={84} y={70} s={0.9} /><Cloud x={326} y={58} s={0.8} /><Bird x={160} y={44} s={0.8} />
      <Island x={200} y={250} w={270} />
      <path className="ink-solid" strokeWidth="9" d="M200 244V152M200 190l-30-30M200 176l28-28" />
      <circle className="w" cx="200" cy="112" r="50" />
      <Coin x={180} y={100} s={1.1} /><Coin x={218} y={92} s={1.2} /><Coin x={202} y={130} s={1} />
      <Coin x={262} y={196} s={0.8} /><Coin x={134} y={226} s={0.7} />
      <TV x={110} y={150} s={0.7} face="chart" legs armR={[38, 50]} />
      <Spark x={330} y={148} />
    </>
  ),

  /** Speaker: a TV head with a red microphone on a tiny stage. */
  speaker: (
    <>
      <Cloud x={76} y={72} s={0.9} /><Cloud x={338} y={96} s={0.9} />
      <Island x={200} y={252} w={250} />
      <TV x={216} y={130} s={0.92} face="dots" legs armL={[-46, 34]} />
      <Mic x={166} y={146} s={1.1} rot={-8} />
      <path d="M96 100q-10 14 0 28M84 90q-18 24 0 48M308 100q10 14 0 28M320 90q18 24 0 48" strokeWidth="2.4" />
      <Spark x={52} y={188} /><Spark x={352} y={200} s={0.8} />
    </>
  ),

  /** News: a TV head reading a paper that unrolls into a stream. */
  news: (
    <>
      <Cloud x={84} y={64} s={0.9} /><Cloud x={338} y={64} s={0.8} />
      <Island x={200} y={252} w={260} />
      <TV x={130} y={140} s={0.8} face="eye" legs armR={[46, 36]} />
      <Paper x={208} y={146} s={2} rot={-6} />
      <path className="r" stroke="none" d="M196 128h22v10h-22z" transform="translate(3 3)" />
      <path className="w" d="M194 126h22v10h-22z" strokeWidth="2.2" />
      <Plane x={326} y={96} rot={-24} s={0.9} /><Trail d="M290 130Q312 116 316 106" />
      <Spark x={52} y={170} />
    </>
  ),

  /** Documents / templates: a stack of paper islands, a founder sorting them. */
  documents: (
    <>
      <Cloud x={82} y={74} s={0.9} /><Bird x={290} y={50} s={0.8} /><Cloud x={338} y={222} s={0.8} />
      <Island x={200} y={256} w={270} />
      <Paper x={226} y={188} s={2.1} rot={-4} /><Paper x={284} y={206} s={1.7} rot={9} /><Paper x={176} y={210} s={1.5} rot={-12} />
      <path className="r" d="M222 170h30v8h-30z" stroke="none" transform="translate(3 3)" /><path className="w" strokeWidth="2.2" d="M219 167h30v8h-30z" />
      <TV x={92} y={152} s={0.74} face="smile" legs armR={[44, 62]} />
      <Spark x={330} y={130} /><Spark x={60} y={70} s={0.8} />
    </>
  ),

  /** Tools: a giant red wrench stuck in a floating rock; a founder with a ladder. */
  tools: (
    <>
      <Cloud x={84} y={72} s={0.9} /><Cloud x={332} y={82} s={0.9} />
      <Island x={200} y={250} w={270} />
      <Wrench x={252} y={170} rot={14} s={2.3} />
      <path className="r" d="M244 124a16 16 0 0 1 10 0l-3 8 3 5-8 3-8-3 3-5z" stroke="none" transform="translate(4 4)" />
      <TV x={118} y={150} s={0.76} face="star" legs armR={[40, 60]} />
      <Spark x={50} y={208} /><Bird x={176} y={46} s={0.8} />
    </>
  ),

  /** Writing / blogs: a typewriter on a rock; paper flows up into a tree of pages. */
  writing: (
    <>
      <Cloud x={84} y={78} s={0.9} /><Cloud x={336} y={92} s={0.8} /><Bird x={320} y={44} s={0.8} />
      <Island x={190} y={252} w={260} />
      <Tree x={290} y={248} s={1.25} />
      <TV x={120} y={156} s={0.78} face="dots" legs armR={[44, 22]} />
      <Paper x={196} y={110} rot={-10} s={1.5} /><Paper x={248} y={78} rot={12} s={1.1} /><Paper x={306} y={120} rot={-4} s={0.9} />
      <Spark x={50} y={92} />
    </>
  ),


  /** About panel: founders build a tower together, a balloon lifting the last block. */
  builders: (
    <>
      <Sun x={324} y={70} r={26} /><Cloud x={78} y={70} s={0.9} /><Bird x={196} y={40} /><Bird x={216} y={52} s={0.7} />
      <Island x={200} y={256} w={320} />
      <rect className="w" x="176" y="212" width="48" height="44" strokeWidth="3.4" /><path strokeWidth="2" d="M188 224h24M188 234h14" />
      <rect className="w" x="182" y="170" width="48" height="42" strokeWidth="3.4" transform="rotate(-3 206 191)" /><path strokeWidth="2" d="M194 182h24" />
      <rect className="w" x="172" y="130" width="46" height="40" strokeWidth="3.4" transform="rotate(4 195 150)" />
      <path className="r" stroke="none" d="M184 96h30v34h-30z" transform="translate(4 4)" /><rect className="w" x="180" y="92" width="30" height="34" strokeWidth="3.4" transform="rotate(-2 195 109)" />
      <path d="M196 92V52" strokeWidth="2.6" /><path className="r" strokeWidth="2.4" d="M196 52h24l-7 8 7 8h-24z" />
      <TV x={96} y={160} s={0.8} face="smile" legs armR={[44, 22]} />
      <TV x={300} y={160} s={0.8} face="heart" screen="r" legs armL={[-44, 22]} />
      <Balloon x={262} y={92} s={0.9} />
      <Spark x={44} y={150} /><Spark x={360} y={200} s={0.8} />
    </>
  ),

  /** Conversation / resources: two TV heads trading speech bubbles on a bench in the clouds. */
  conversation: (
    <>
      <Cloud x={70} y={66} s={0.9} /><Cloud x={340} y={72} s={0.8} />
      <Island x={200} y={252} w={270} />
      <TV x={130} y={150} s={0.8} face="dots" legs />
      <TV x={270} y={150} s={0.8} face="heart" screen="r" legs flip />
      <path className="w" strokeWidth="2.6" d="M118 62h50a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-22l-10 10v-10h-18a8 8 0 0 1-8-8V70a8 8 0 0 1 8-8z" />
      <path className="r" d="M240 52h54a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-12v10l-10-10h-32a8 8 0 0 1-8-8V60a8 8 0 0 1 8-8z" transform="translate(3 3)" stroke="none" />
      <path className="w" strokeWidth="2.6" d="M240 52h54a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-12v10l-10-10h-32a8 8 0 0 1-8-8V60a8 8 0 0 1 8-8z" />
      <path strokeWidth="2.2" d="M126 76h34M126 86h22M250 66h42M250 76h28" />
      <Spark x={200} y={120} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type SurrealName = keyof typeof SCENES;

export default function SurrealArt({ name, className = "" }: { name: SurrealName; className?: string }) {
  return (
    <svg className={`surreal ${className}`.trim()} viewBox="0 0 400 320" role="presentation" aria-hidden="true" focusable="false">
      <defs>
        {/* Rough ink edge: a tiny displacement so lines read as brushed, not ruled. */}
        <filter id="surreal-ink" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter="url(#surreal-ink)" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        {SCENES[name]}
      </g>
    </svg>
  );
}

export const SURREAL_NAMES = Object.keys(SCENES) as SurrealName[];
