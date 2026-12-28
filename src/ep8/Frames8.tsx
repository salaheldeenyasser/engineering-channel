import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, SheetDefs, useCanvas } from "../ep1/kit";
import { capP, unit, roundRect, RATIO } from "../ep1/geom";
import { Comet } from "../ep1/Side";

/* ---------- minute 8, the frames that are not the section ----------
   Each one is a pure component of local time and canvas. Sizes come off unit() or capP()
   so the portrait cut is the same drawing at phone size, and the wide cut is authored for
   a 1920 frame rather than scaled up from the portrait drawing. */

const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps - start;
};

const OUT = Easing.bezier(0.33, 1, 0.68, 1);
const SOFT = Easing.bezier(0.4, 0, 0.3, 1);

const ease = (local: number, a: number, b: number, from = 0, to = 1, e = OUT) =>
  interpolate(local, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/* ---------- b121: the square, and the stress that gathers in its corners ----------
   The square is the second half of the comparison the previous minute opened (a circle
   inside the frame rectangle). Here it is alone: one outline, four sharp corners, and the
   stress crowding into them until the corners are the brightest thing on the frame. */
export const Square: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const S = (wide ? 660 : 560) * U;
  const cx = W / 2, cy = H * (wide ? 0.44 : 0.40);
  const draw = ease(local, 0.06, 0.82);
  const pile = ease(local, 0.45, 3.05, 0, 1, SOFT);
  const per = 4 * S;
  const corners: Array<[number, number]> = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <defs>
        <radialGradient id="cornerHeat">
          <stop offset="0%" stopColor={rgba(theme.hero, 0.9)} />
          <stop offset="55%" stopColor={rgba(theme.hero, 0.28)} />
          <stop offset="100%" stopColor={rgba(theme.hero, 0)} />
        </radialGradient>
      </defs>
      {/* the sheet the outline is laid on, so the square is on a surface and not in air */}
      <rect x={cx - S * 0.78} y={cy - S * 0.78} width={S * 1.56} height={S * 1.56} rx={12 * U} fill={rgba("#0E141A", 0.45)} />
      {/* the heat under the four corners */}
      {corners.map(([sx, sy], k) => (
        <circle key={`h${k}`} cx={cx + (sx * S) / 2} cy={cy + (sy * S) / 2} r={130 * U * (0.62 + 0.38 * pile)}
          fill="url(#cornerHeat)" opacity={0.55 * pile} />
      ))}
      {/* the square itself, drawn on from the top left corner */}
      <rect x={cx - S / 2} y={cy - S / 2} width={S} height={S} fill="none" stroke={rgba(theme.cream, 0.95)} strokeWidth={6}
        strokeDasharray={`${per}`} strokeDashoffset={`${per * (1 - draw)}`} />
      {/* four sharp corners, and the field piling into them */}
      {corners.map(([sx, sy], k) => (
        <g key={k} transform={`translate(${cx + (sx * S) / 2} ${cy + (sy * S) / 2}) scale(${-sx} ${-sy})`}>
          {Array.from({ length: 6 }, (_, i) => {
            const rad = (24 + i * 30) * U * (1.18 - 0.18 * pile);
            return (
              <path key={i} d={`M0 ${rad} A${rad} ${rad} 0 0 0 ${rad} 0`} fill="none"
                stroke={rgba(theme.hero, (0.9 - i * 0.13) * pile)} strokeWidth={3} strokeLinecap="round" />
            );
          })}
        </g>
      ))}
    </svg>
  );
};

/* ---------- b122: what the three shapes cost ----------
   One baseline, three columns. Above it the glass each shape can hold, below it the metal
   each shape needs to carry the load. The rounded rectangle wins both rows, which is the
   caption's whole claim, so it is the only column that carries the hero colour. */
export const Trade: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const B = (wide ? 230 : 172) * U;
  const xs = wide ? [W * 0.36, W * 0.54, W * 0.72] : [W * 0.325, W * 0.55, W * 0.775];
  const labelX = W * (wide ? 0.145 : 0.055);
  /* the wide column is taller than the portrait one, so the shapes sit higher and the
     baseline lower: at the portrait numbers the glass bars grew up into the shapes */
  const yShape = H * (wide ? 0.155 : 0.255);
  const yBase = H * (wide ? 0.52 : 0.475);
  const gMax = (wide ? 200 : 190) * U;
  const wMax = (wide ? 150 : 140) * U;
  const barW = (wide ? 150 : 118) * U;
  const cols = [
    { glass: 0.69, weight: 1.0, label: "CIRCLE" },
    { glass: 0.875, weight: 1.28, label: "SQUARE" },
    { glass: 1.0, weight: 0.72, label: "ROUNDED" },
  ];
  const bars = ease(local, 0.55, 2.45, 0, 1, OUT);
  const shapes = ease(local, 0.1, 0.9, 0, 1, OUT);
  const rule = ease(local, 0.35, 1.5, 0, 1, OUT);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the baseline both rows hang off */}
      <line x1={xs[0] - barW * 1.1} y1={yBase} x2={xs[0] + (xs[2] - xs[0]) * rule + barW * 1.1 * rule} y2={yBase}
        stroke={rgba(theme.cream, 0.42)} strokeWidth={3} />
      {cols.map((c, i) => {
        const win = i === 2;
        const col = win ? theme.hero : theme.cream;
        const a = win ? 1 : 0.62;
        const gh = gMax * c.glass * bars;
        const wh = wMax * (c.weight / 1.28) * bars;
        return (
          <g key={c.label}>
            {/* the shape, in the same bounding box for all three */}
            <g opacity={shapes} transform={`translate(${xs[i]} ${yShape})`}>
              {i === 0 ? (
                <circle r={B / 2} fill="none" stroke={rgba(col, a)} strokeWidth={6} />
              ) : i === 1 ? (
                <rect x={-B / 2} y={-B / 2} width={B} height={B} fill="none" stroke={rgba(col, a)} strokeWidth={6} />
              ) : (
                <path d={roundRect(-B / 2, (-B * RATIO.hOverW) / 2, B, B * RATIO.hOverW, B * RATIO.rOverW)}
                  fill="none" stroke={rgba(col, a)} strokeWidth={6} />
              )}
            </g>
            {/* glass, up from the baseline */}
            <rect x={xs[i] - barW / 2} y={yBase - gh} width={barW} height={gh} fill={rgba(col, win ? 0.92 : 0.42)} />
            {/* weight, down from it: a narrower hollow bar, so the two rows never read as one */}
            <rect x={xs[i] - barW * 0.31} y={yBase + 10 * U} width={barW * 0.62} height={wh}
              fill={rgba(col, win ? 0.34 : 0.14)} stroke={rgba(col, win ? 0.95 : 0.55)} strokeWidth={3} />
            <text x={xs[i]} y={yBase + wMax + (wide ? 58 : 56) * U} textAnchor="middle" fontFamily="CapBold"
              fontSize={capP(W, H, wide ? 40 : 30)} letterSpacing="0.16em" fill={rgba(col, win ? 1 : 0.8)}>{c.label}</text>
          </g>
        );
      })}
      {/* the two rows, named at the left */}
      <text x={labelX} y={yBase - gMax - (wide ? 24 : 20) * U} textAnchor="start" fontFamily="CapBold"
        fontSize={capP(W, H, wide ? 34 : 26)} letterSpacing="0.22em" fill={rgba(theme.cream, 0.75)}>GLASS</text>
      <text x={labelX} y={yBase + wMax * 0.5 + (wide ? 12 : 10) * U} textAnchor="start" fontFamily="CapBold"
        fontSize={capP(W, H, wide ? 34 : 26)} letterSpacing="0.22em" fill={rgba(theme.cream, 0.75)}>WEIGHT</text>
    </svg>
  );
};

/* ---------- b123: the window, and seventy years that did not touch it ----------
   The shape holds still in the top half while a year strip beneath it runs to seventy:
   the point of the beat is that nothing moved. */
export const Seventy: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const ww = (wide ? 600 : 520) * U, wh = ww * RATIO.hOverW, rr = ww * RATIO.rOverW;
  const cx = W / 2, cy = H * (wide ? 0.30 : 0.315);
  const x0 = W * (wide ? 0.16 : 0.12), x1 = W * (wide ? 0.84 : 0.855);
  const y = H * (wide ? 0.66 : 0.545);
  const run = ease(local, 0.35, 2.9, 0, 1, Easing.bezier(0.3, 0.1, 0.25, 1));
  const settle = ease(local, 0.1, 0.9, 0, 1, OUT);
  const years = Math.round(run * 70);
  const px = (yr: number) => x0 + ((x1 - x0) * yr) / 70;
  const headX = px(run * 70);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the window, unchanged */}
      <g opacity={settle}>
        <path d={roundRect(cx - ww / 2, cy - wh / 2, ww, wh, rr)} fill={rgba("#0A0F14", 0.9)}
          stroke={rgba(theme.cream, 0.95)} strokeWidth={6} />
        <path d={roundRect(cx - ww / 2 + 12 * U, cy - wh / 2 + 12 * U, ww - 24 * U, wh - 24 * U, rr - 10 * U)}
          fill={rgba("#8FB3CC", 0.14)} />
      </g>
      {/* the strip: seventy years under a window that does not move */}
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={rgba(theme.cream, 0.5)} strokeWidth={3} />
      {Array.from({ length: 71 }, (_, i) => {
        if (i / 70 > run + 0.001) return null;
        const big = i % 10 === 0;
        return (
          <line key={i} x1={px(i)} y1={y} x2={px(i)} y2={y + (big ? (wide ? 42 : 30) : (wide ? 22 : 15)) * U}
            stroke={rgba(theme.cream, big ? 0.7 : 0.3)} strokeWidth={big ? 3 : 2} />
        );
      })}
      {/* the years that have run */}
      <rect x={x0} y={y - 8 * U} width={Math.max(0, headX - x0)} height={8 * U} fill={rgba(theme.hero, 0.9)} />
      <line x1={headX} y1={y - (wide ? 56 : 42) * U} x2={headX} y2={y + (wide ? 42 : 30) * U} stroke={rgba(theme.hero, 0.95)} strokeWidth={4} />
      <text x={headX} y={y - (wide ? 76 : 58) * U} textAnchor="middle" fontFamily="NumAnton"
        fontSize={capP(W, H, wide ? 92 : 74)} fill={rgba(theme.hero, 0.98)}>{years}</text>
      <text x={x0} y={y + (wide ? 96 : 74) * U} textAnchor="start" fontFamily="CapBold"
        fontSize={capP(W, H, wide ? 34 : 26)} letterSpacing="0.22em" fill={rgba(theme.cream, 0.8)}>YEARS</text>
    </svg>
  );
};

/* ---------- b124: the held breath before the payoff ---------- */
export const Breath: React.FC = () => {
  const { W, H } = useCanvas();
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, top: H * 0.47, height: H * 0.16,
      background: "radial-gradient(ellipse at 50% 50%, rgba(12,18,24,0.55) 0%, rgba(12,18,24,0) 70%)",
    }} />
  );
};

/* ---------- b125 and b126: the claim, on the strip, and the rig under it ---------- */
export const Claim: React.FC<{ start: number; rig?: boolean }> = ({ start, rig = false }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const x0 = W * (wide ? 0.18 : 0.14), x1 = W * (wide ? 0.86 : 0.86);
  const y = H * (wide ? 0.50 : 0.44);
  const MAX = 18000;
  const px = (v: number) => x0 + ((x1 - x0) * v) / MAX;
  const land = ease(local, 0.12, 0.85, 0, 1, SOFT);
  const rule = ease(local, 0.05, 0.7, 0, 1, OUT);
  const rigIn = rig ? ease(local, 0.35, 1.35, 0, 1, OUT) : 0;
  const rigLen = (wide ? 520 : 430) * U;
  const rigCy = H * (wide ? 0.72 : 0.53);
  const markX = px(16000);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <line x1={x0} y1={y} x2={x0 + (x1 - x0) * rule} y2={y} stroke={rgba(theme.cream, 0.68)} strokeWidth={4} />
      {Array.from({ length: 19 }, (_, i) => (
        <line key={i} x1={px(i * 1000)} y1={y} x2={px(i * 1000)} y2={y + (i % 2 === 0 ? (wide ? 40 : 26) : (wide ? 24 : 16)) * U}
          stroke={rgba(theme.cream, i % 2 === 0 ? 0.5 : 0.25)} strokeWidth={2} />
      ))}
      {/* the mark the test made */}
      <g opacity={land}>
        <line x1={markX} y1={y - (wide ? 74 : 56) * U} x2={markX} y2={y + (wide ? 54 : 40) * U} stroke={rgba(theme.hero, 0.95)} strokeWidth={5} />
        <text x={markX} y={y - (wide ? 92 : 72) * U} textAnchor="middle" fontFamily="NumAnton"
          fontSize={capP(W, H, wide ? 116 : 92)} fill={rgba(theme.hero, 0.98)}>16,000</text>
        <text x={markX} y={y - (wide ? 186 : 154) * U} textAnchor="middle" fontFamily="CapBold"
          fontSize={capP(W, H, wide ? 34 : 26)} letterSpacing="0.24em" fill={rgba(theme.cream, 0.85)}>CYCLES</text>
      </g>
      {/* the article that made it, seated under the number */}
      {rig ? (
        <g opacity={rigIn} transform={`translate(${W / 2 - rigLen * 0.59} ${rigCy})`}>
          <rect x={0} y={-rigLen * 0.17} width={rigLen * 1.18} height={rigLen * 0.34} rx={10 * U}
            fill={rgba("#0E151B", 0.45)} stroke={rgba(theme.cream, 0.45)} strokeWidth={3} />
          <g transform={`translate(${rigLen * 0.09} ${0})`}>
            <Comet len={rigLen} fill={rgba("#B9C6CF", 0.92)} cockpit={false} />
          </g>
        </g>
      ) : null}
    </svg>
  );
};

/* ---------- b127, b128 and b129: the shortfall on one scale ----------
   One strip, 0 to 16,000. The test's number sits at the far right; the two aircraft's own
   counts land far to its left, so the distance is the picture before the caption says so.
   The mark that just arrived carries the hero colour and the one before it steps back. */
export const Lesson: React.FC<{ start: number; mode: "elba" | "naples" | "lesson" }> = ({ start, mode }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const x0 = W * (wide ? 0.16 : 0.12), x1 = W * (wide ? 0.84 : 0.855);
  const y = H * (wide ? 0.46 : 0.44);
  const MAX = 16000;
  const px = (v: number) => x0 + ((x1 - x0) * v) / MAX;
  const rule = ease(local, 0.05, 0.7, 0, 1, OUT);
  const elbaIn = mode === "elba" ? ease(local, 0.25, 1.1, 0, 1, SOFT) : 1;
  const naplesIn = mode === "naples" ? ease(local, 0.25, 1.1, 0, 1, SOFT) : mode === "lesson" ? 1 : 0;
  const fill = mode === "lesson" ? ease(local, 0.35, 1.9, 0, 1, SOFT) : 0;
  const num = capP(W, H, wide ? 92 : 66);
  const heroElba = mode === "elba";
  const heroNaples = mode === "naples";

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <line x1={x0} y1={y} x2={x0 + (x1 - x0) * rule} y2={y} stroke={rgba(theme.cream, 0.55)} strokeWidth={4} />
      {Array.from({ length: 17 }, (_, i) => (
        <line key={i} x1={px(i * 1000)} y1={y} x2={px(i * 1000)} y2={y + (i % 2 === 0 ? (wide ? 40 : 26) : (wide ? 24 : 16)) * U}
          stroke={rgba(theme.cream, i % 2 === 0 ? 0.5 : 0.25)} strokeWidth={2} />
      ))}
      {/* the gap itself, once the caption calls it the lesson */}
      {fill > 0 ? (
        <rect x={px(900)} y={y - (wide ? 34 : 24) * U} width={(px(16000) - px(900)) * fill} height={(wide ? 34 : 24) * U}
          fill={rgba(theme.hero, 0.8)} />
      ) : null}
      {/* the test's own number, held at the right end */}
      <line x1={px(16000)} y1={y - (wide ? 74 : 56) * U} x2={px(16000)} y2={y + (wide ? 54 : 40) * U}
        stroke={rgba(theme.cream, 0.85)} strokeWidth={4} />
      <text x={px(16000)} y={y - (wide ? 88 : 66) * U} textAnchor="middle" fontFamily="NumAnton"
        fontSize={num} fill={rgba(theme.cream, 0.85)}>16,000</text>
      {/* Elba's count */}
      <g opacity={elbaIn}>
        <line x1={px(1290)} y1={y - (wide ? 62 : 46) * U} x2={px(1290)} y2={y + 4 * U}
          stroke={rgba(heroElba ? theme.hero : theme.cream, heroElba ? 0.95 : 0.8)} strokeWidth={4} />
        <text x={px(1290)} y={y - (wide ? 88 : 66) * U} textAnchor="middle" fontFamily="NumAnton"
          fontSize={num} fill={rgba(heroElba ? theme.hero : theme.cream, heroElba ? 0.98 : 0.8)}>1,290</text>
      </g>
      {/* Naples' count, a shorter mark hanging under the axis so the two labels cannot touch */}
      <g opacity={naplesIn}>
        <line x1={px(900)} y1={y - 4 * U} x2={px(900)} y2={y + (wide ? 62 : 46) * U}
          stroke={rgba(heroNaples ? theme.hero : theme.cream, heroNaples ? 0.95 : 0.8)} strokeWidth={4} />
        <text x={px(900)} y={y + (wide ? 116 : 88) * U} textAnchor="middle" fontFamily="NumAnton"
          fontSize={num} fill={rgba(heroNaples ? theme.hero : theme.cream, heroNaples ? 0.98 : 0.8)}>900</text>
      </g>
    </svg>
  );
};

/* ---------- b130 and b132: the article and the airplane that was sold ----------
   Two side elevations, both clean, and no mark of neglect on either. The stamp on the
   tested one is the only difference, and in b132 it is pulsing: the squeeze is the story,
   not the engineers. */
export const Pair: React.FC<{ start: number; stamp: boolean; opacity?: number }> = ({ start, stamp, opacity = 1 }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const len = (wide ? 600 : 620) * U;
  const inA = ease(local, 0.1, 1.0, 0, 1, OUT);
  const inB = ease(local, 0.35, 1.25, 0, 1, OUT);
  const pulse = stamp ? 1 + 0.055 * Math.sin((local - 0.6) * 5.4) : 1;
  const stampIn = stamp ? ease(local, 0.55, 1.05, 0, 1, SOFT) : 0;
  const fw = len * 1.18, fh = len * 0.40;

  const posA = wide ? { x: W * 0.29, y: H * 0.46 } : { x: W * 0.5, y: H * 0.245 };
  const posB = wide ? { x: W * 0.71, y: H * 0.46 } : { x: W * 0.5, y: H * 0.435 };

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }} opacity={opacity}>
      <SheetDefs />
      {/* the article, in its frame */}
      <g opacity={inA} transform={`translate(${posA.x - fw / 2} ${posA.y - fh / 2})`}>
        <rect x={0} y={0} width={fw} height={fh} rx={12 * U} fill={rgba("#0E151B", 0.45)} stroke={rgba(theme.cream, 0.4)} strokeWidth={3} />
        <g transform={`translate(${len * 0.09} ${fh / 2})`}>
          <Comet len={len} fill={rgba("#C6D2DA", 0.95)} cockpit={false} />
          {stamp ? (
            <g opacity={stampIn} transform={`translate(${len * 0.34} ${-len * 0.02}) scale(${pulse})`}>
              <rect x={-46 * U} y={-26 * U} width={92 * U} height={52 * U} rx={6 * U} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={4} />
              <text x={0} y={11 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 34 : 26)}
                letterSpacing="0.1em" fill={rgba(theme.hero, 0.98)}>2.0x</text>
            </g>
          ) : null}
        </g>
        <text x={fw / 2} y={fh + (wide ? 54 : 44) * U} textAnchor="middle" fontFamily="CapBold"
          fontSize={capP(W, H, wide ? 32 : 26)} letterSpacing="0.22em" fill={rgba(theme.cream, 0.8)}>TEST ARTICLE</text>
      </g>
      {/* the airplane that went to the airlines, untouched */}
      <g opacity={inB} transform={`translate(${posB.x - len / 2} ${posB.y})`}>
        <Comet len={len} fill={rgba("#DCE6EC", 0.95)} hi="#FFFFFF" cockpit={false} />
        <text x={len / 2} y={(wide ? 150 : 168) * U} textAnchor="middle" fontFamily="CapBold"
          fontSize={capP(W, H, wide ? 32 : 26)} letterSpacing="0.22em" fill={rgba(theme.cream, 0.8)}>PRODUCTION</text>
      </g>
    </svg>
  );
};

/* ---------- the modern airliner ----------
   The shot list's own note: a current airliner is a lot of new silhouette for two beats, so
   the same Comet-derived body carries a modern window row and a winglet. */
const Airliner: React.FC<{ len: number; fill: string; hi?: string; winglet?: boolean }> = ({ len, fill, hi = "#FFFFFF", winglet = true }) => {
  const s = len / 1000;
  return (
    <g>
      <Comet len={len} fill={fill} hi={hi} windows cockpit={false} />
      {winglet ? (
        <g transform={`scale(${s})`}>
          <path d="M302 90 L288 52 Q285 43 296 43 L308 43 Q316 43 318 51 L330 86 Z" fill={fill} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- b133: the squeeze hid the answer, and the shape it left behind ----------
   The stamped article goes out of the frame and the airplane you actually board comes in,
   with one window corner marked: the radius is the thing that survived. */
export const Inherit: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const out = ease(local, 0.15, 2.1, 0, 1, SOFT);
  const arrive = ease(local, 2.0, 3.1, 0, 1, OUT);
  const mark = ease(local, 3.0, 3.9, 0, 1, SOFT);
  const len = (wide ? 860 : 760) * U;
  const cy = H * (wide ? 0.44 : 0.34);
  const x = W / 2 - len / 2;
  /* the fourth window from the nose in the Comet's own units: x = 610, top edge y = -40 */
  const wx = x + 610 * (len / 1000) + 17 * (len / 1000);
  const wy = cy - 40 * (len / 1000);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the article that is leaving fades where it stood: an unpositioned Comet sits at the
          svg origin and its fin pokes into the top-left corner, which is what the first render
          of this beat did */}
      <g opacity={1 - out} transform={`translate(${W / 2 - (len * 0.86) / 2} ${cy})`}>
        <Comet len={len * 0.86} fill={rgba("#C6D2DA", 0.9)} cockpit={false} />
        <g transform={`translate(${len * 0.86 * 0.34} ${-len * 0.02})`}>
          <rect x={-44 * U} y={-24 * U} width={88 * U} height={48 * U} rx={6 * U} fill="none" stroke={rgba(theme.hero, 0.9)} strokeWidth={4} />
          <text x={0} y={10 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 32 : 24)}
            letterSpacing="0.1em" fill={rgba(theme.hero, 0.95)}>2.0x</text>
        </g>
      </g>
      <g opacity={arrive} transform={`translate(0 ${(1 - arrive) * 22 * U})`}>
        <g transform={`translate(${x} ${cy})`}>
          <Airliner len={len} fill={rgba("#DCE6EC", 0.95)} />
        </g>
        {/* the corner the whole film is about, on a window you can actually sit at */}
        <g opacity={mark}>
          <circle cx={wx} cy={wy} r={(wide ? 74 : 62) * U * (0.6 + 0.4 * mark)} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={4} />
          <line x1={wx + (wide ? 74 : 62) * U * 0.7} y1={wy - (wide ? 74 : 62) * U * 0.7} x2={wx + (wide ? 200 : 150) * U} y2={wy - (wide ? 200 : 150) * U}
            stroke={rgba(theme.hero, 0.7)} strokeWidth={3} />
          <text x={wx + (wide ? 208 : 156) * U} y={wy - (wide ? 208 : 158) * U} textAnchor="start" fontFamily="CapBold"
            fontSize={capP(W, H, wide ? 34 : 26)} letterSpacing="0.2em" fill={rgba(theme.hero, 0.95)}>RADIUS</text>
        </g>
      </g>
    </svg>
  );
};

/* ---------- b134: the number on the skin ----------
   The figure is the film's own: sixteen thousand cycles is what the test proved this skin
   takes, and it is the number a modern airplane's skin is certified to. */
export const Cycles: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const len = (wide ? 720 : 580) * U;
  const cy = H * (wide ? 0.24 : 0.21);
  const land = ease(local, 0.15, 1.0, 0, 1, SOFT);
  const lead = ease(local, 0.5, 1.4, 0, 1, OUT);
  const figY = H * (wide ? 0.52 : 0.35);
  const labY = H * (wide ? 0.60 : 0.40);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <g transform={`translate(${W / 2 - len / 2} ${cy})`}>
        <Airliner len={len} fill={rgba("#DCE6EC", 0.95)} />
      </g>
      {/* the leader from the skin down to the figure */}
      <line x1={W / 2} y1={cy + 34 * (len / 1000)} x2={W / 2} y2={cy + 34 * (len / 1000) + (figY - cy - 40) * lead}
        stroke={rgba(theme.cream, 0.5)} strokeWidth={3} strokeDasharray="8 10" />
      <g opacity={land}>
        <text x={W / 2} y={figY} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 150 : 112)}
          fill={rgba(theme.hero, 0.98)}>16,000</text>
        <text x={W / 2} y={labY} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 38 : 28)}
          letterSpacing="0.24em" fill={rgba(theme.cream, 0.85)}>CYCLES</text>
      </g>
    </svg>
  );
};

/* ---------- the rule page: used twice, so the page cannot drift between beats ---------- */
const RulePage: React.FC<{ cx: number; cy: number; w: number; h: number; lit: number; opacity?: number; dim?: number }> =
  ({ cx, cy, w, h, lit, opacity = 1, dim = 1 }) => {
    const { theme } = useLook();
    const U = unit(1, 1);
    const x = cx - w / 2, y = cy - h / 2;
    const lines = 8;
    return (
      <g opacity={opacity}>
        <rect x={x} y={y} width={w} height={h} rx={10 * U} fill={rgba("#0E141A", 0.9)} stroke={rgba(theme.cream, 0.42 * dim)} strokeWidth={3} />
        <rect x={x + w * 0.07} y={y + h * 0.11} width={w * 0.34} height={h * 0.045} fill={rgba(theme.cream, 0.5 * dim)} />
        {Array.from({ length: lines }, (_, i) => {
          const ly = y + h * (0.26 + i * 0.088);
          const lw = w * (i === lines - 1 ? 0.52 : 0.82 - (i % 3) * 0.06);
          const hot = i === 3;
          return (
            <g key={i}>
              <rect x={x + w * 0.07} y={ly} width={lw} height={h * 0.026} fill={rgba(theme.cream, 0.3 * dim)} />
              {hot ? (
                <rect x={x + w * 0.06} y={ly - h * 0.012} width={(lw + w * 0.03) * lit} height={h * 0.05} fill={rgba(theme.hero, 0.85)} />
              ) : null}
            </g>
          );
        })}
      </g>
    );
  };

/* ---------- b135: the rule comes back, and one line of it lights ---------- */
export const Rule: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const settle = ease(local, 0.05, 0.8, 0, 1, OUT);
  const lit = ease(local, 0.6, 1.8, 0, 1, OUT);
  const w = (wide ? 900 : 760) * U, h = (wide ? 560 : 520) * U;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <g opacity={settle}>
        <RulePage cx={W / 2} cy={H * (wide ? 0.42 : 0.345)} w={w} h={h} lit={lit} />
      </g>
    </svg>
  );
};

/* ---------- b136: one cabin ticked, one crossed, and the frame closes ----------
   The last beat of the episode's argument, and the last beat of the minute: the page steps
   up, the two cabins settle under it, the cross lands, the tick lands, and then the frame
   goes still on the tick. The close is a held frame, not the picture running out. */
export const Prove: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const rise = ease(local, 0.05, 0.85, 0, 1, OUT);
  const cabIn = ease(local, 0.5, 1.3, 0, 1, OUT);
  const cross = ease(local, 1.9, 2.25, 0, 1, SOFT);
  const tick = ease(local, 2.6, 2.95, 0, 1, SOFT);
  const dim = ease(local, 3.0, 3.35, 0, 1, SOFT);
  const w = (wide ? 900 : 760) * U, h = (wide ? 560 : 520) * U;
  const pageY = H * (wide ? 0.42 : 0.345) + (H * (wide ? -0.15 : -0.14)) * rise;
  const R = (wide ? 128 : 108) * U;
  const cabY = H * (wide ? 0.62 : 0.445);
  const cabX = wide ? [W * 0.38, W * 0.62] : [W * 0.30, W * 0.70];
  const crossA = 1 - 0.55 * dim;

  const cabin = (x: number, stamped: boolean) => (
    <g transform={`translate(${x} ${cabY})`}>
      <circle r={R} fill={rgba("#1B252D", 0.96)} stroke={rgba(theme.cream, 0.75)} strokeWidth={5} />
      <circle r={R - 16 * U} fill="none" stroke={rgba(theme.cream, 0.16)} strokeWidth={2} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * (R - 34 * U)} cy={Math.sin(a) * (R - 34 * U)} r={2.6 * U} fill={rgba(theme.cream, 0.4)} />;
      })}
      <rect x={-R * 0.28} y={-R * 0.24} width={R * 0.56} height={R * 0.46} rx={R * 0.16}
        fill={rgba("#0A0F14", 0.95)} stroke={rgba(theme.cream, 0.9)} strokeWidth={4} />
      {stamped ? (
        <g transform={`translate(${R * 0.02} ${R * 0.02})`}>
          <rect x={-40 * U} y={-22 * U} width={80 * U} height={44 * U} rx={5 * U} fill="none"
            stroke={rgba(theme.cream, 0.75)} strokeWidth={3} />
          <text x={0} y={9 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 30 : 24)}
            fill={rgba(theme.cream, 0.8)}>2.0x</text>
        </g>
      ) : null}
    </g>
  );

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <RulePage cx={W / 2} cy={pageY} w={w} h={h} lit={0} dim={1 - 0.4 * dim} />
      <g opacity={cabIn}>
        {/* the cabin that was squeezed */}
        <g opacity={crossA}>{cabin(cabX[0], true)}</g>
        <line x1={cabX[0] - R * 0.9} y1={cabY - R * 0.9} x2={cabX[0] - R * 0.9 + R * 1.8 * cross} y2={cabY - R * 0.9 + R * 1.8 * cross}
          stroke={rgba(theme.cream, 0.9 * crossA)} strokeWidth={6} strokeLinecap="round" />
        <line x1={cabX[0] + R * 0.9} y1={cabY - R * 0.9} x2={cabX[0] + R * 0.9 - R * 1.8 * cross} y2={cabY - R * 0.9 + R * 1.8 * cross}
          stroke={rgba(theme.cream, 0.9 * crossA)} strokeWidth={6} strokeLinecap="round" />
        {/* the cabin that never was */}
        {cabin(cabX[1], false)}
        <path d={`M${cabX[1] - R * 0.58} ${cabY + R * 0.02} l${R * 0.44} ${R * 0.44} l${R * 0.9} ${-R * 0.92}`}
          fill="none" stroke={rgba(theme.hero, 0.98)} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={`${R * 2.4}`} strokeDashoffset={`${R * 2.4 * (1 - tick)}`} />
      </g>
    </svg>
  );
};

/* ---------- b137: the closing image ----------
   The window on the night ground, the moon behind it, the reeds in front. The plan asks for
   nothing to be proved here and nothing to move: the frame holds while the world breathes,
   which is how the episode ends. */
export const Close: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const ww = (wide ? 520 : 390) * U, wh = ww * RATIO.hOverW, rr = ww * RATIO.rOverW;
  const cx = W / 2;
  /* the ground horizon the shell draws for this staging, so the window stands on it */
  const hz = H * (wide ? 700 / 1080 : 1000 / 1920);
  const cy = hz + (wide ? 58 : 52) * U - wh / 2;
  const settle = ease(local, 0.12, 1.0, 0, 1, OUT);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <defs>
        <radialGradient id="closeRim">
          <stop offset="0%" stopColor={rgba(theme.moon3, 0.22)} />
          <stop offset="100%" stopColor={rgba(theme.moon3, 0)} />
        </radialGradient>
      </defs>
      {/* the moonlight the window is standing in front of */}
      <ellipse cx={cx} cy={cy} rx={ww * 1.5} ry={wh * 1.15} fill="url(#closeRim)" opacity={settle} />
      {/* the shadow it lays on the ground */}
      <ellipse cx={cx} cy={hz + (wide ? 62 : 56) * U} rx={ww * 0.66} ry={(wide ? 24 : 20) * U} fill="rgba(2,3,5,0.62)" opacity={settle} />
      <g opacity={settle}>
        <path d={roundRect(cx - ww / 2, cy - wh / 2, ww, wh, rr)} fill="rgba(6,8,11,0.94)"
          stroke={rgba(theme.moon3, 0.5)} strokeWidth={4} />
        <path d={roundRect(cx - ww / 2 + 11 * U, cy - wh / 2 + 11 * U, ww - 22 * U, wh - 22 * U, rr - 9 * U)}
          fill={rgba(theme.moon2, 0.13)} />
        {/* the moon's rim along the top edge, the only bright line in the frame */}
        <path d={`M${cx - ww / 2 + rr} ${cy - wh / 2} L${cx + ww / 2 - rr} ${cy - wh / 2}`}
          stroke={rgba(theme.cream, 0.55)} strokeWidth={3} strokeLinecap="round" />
      </g>
    </svg>
  );
};
