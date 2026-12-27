import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, SheetDefs, useCanvas } from "../ep1/kit";
import { capP, unit, roundRect } from "../ep1/geom";

/* ---------- minute 7, the frames that are not the section ----------
   Each one is a pure component of local time and canvas. Sizes come off unit() or capP()
   so the portrait cut is the same drawing at phone size, and the wide cut is authored
   larger for a 1920 frame rather than scaled up. The minute has two drawings that carry
   most of it: the window in section (two panes and the gap) and the close detail of the
   inner pane with its breather hole. */

const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps - start;
};

const E = Easing.bezier(0.4, 0, 0.3, 1);
const O = Easing.bezier(0.22, 1, 0.36, 1);

/* ---------- beat 101: the date the regulation changed ---------- */
export const Date1956: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const { fps } = useVideoConfig();
  const settle = spring({ frame: Math.max(0, local - 0.35) * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });
  const rule = interpolate(local, [0.15, 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: O });
  const cy = H * (wide ? 0.40 : 0.36);
  const bandW = W * (wide ? 0.46 : 0.62);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <text x={W / 2} y={cy - (wide ? 190 : 210) * U} textAnchor="middle" fontFamily="CapBold"
        fontSize={capP(W, H, wide ? 40 : 34)} letterSpacing="0.34em" fill={rgba(theme.cream, 0.62)}>THE REGULATION</text>
      <g opacity={Math.min(1, settle * 1.3)} transform={`translate(0 ${(1 - settle) * 26 * U})`}>
        <text x={W / 2} y={cy + (wide ? 92 : 96) * U} textAnchor="middle" fontFamily="NumAnton"
          fontSize={capP(W, H, wide ? 300 : 250)} fill={rgba(theme.hero, 0.98)}
          style={{ textShadow: `0 0 90px ${rgba(theme.hero, 0.35)}` }}>1956</text>
      </g>
      <line x1={W / 2 - (bandW * rule) / 2} y1={cy + (wide ? 150 : 158) * U} x2={W / 2 + (bandW * rule) / 2} y2={cy + (wide ? 150 : 158) * U}
        stroke={rgba(theme.cream, 0.5)} strokeWidth={4} />
    </svg>
  );
};

/* ---------- beats 103-106, 110-112, 115-117: the window in section ----------
   One drawing for the whole passage, so the panes cannot drift between beats: the outer
   pane on the left, the inner pane on the right, the gap between them, cabin to the right.
   Everything that happens in the next twenty seconds is a parameter of this one object. */
type PaneMode = "one" | "gap" | "load" | "fail" | "leak" | "shift" | "slack" | "outward" | "reverse" | "fill";

export const Panes: React.FC<{ start: number; mode: PaneMode }> = ({ start, mode }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const cy = H * (wide ? 0.44 : 0.40);
  const paneH = (wide ? 540 : 690) * U;
  const t = (wide ? 52 : 64) * U;          // one pane's thickness
  const cx = W / 2;

  const open = mode === "one" ? 0
    : mode === "gap" ? interpolate(local, [0.1, 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E })
      : mode === "fill" ? 1.35 : 1;
  const gapW = (wide ? 74 : 62) * U * (0.35 + 0.65 * open) * (mode === "fill" ? 1.0 + 0.35 * interpolate(local, [0.2, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E }) : 1);
  const second = mode === "one" ? 0 : interpolate(local, [0.0, 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: O });

  const outerL = cx - gapW / 2 - t, innerL = cx + gapW / 2;
  const bulge = (mode === "slack" ? 8 : mode === "load" ? 10 : mode === "fail" ? 16 : 4) * U;
  const press = interpolate(local, [0.15, 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: O });
  const crack = mode === "fail" ? interpolate(local, [0.9, 2.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E }) : 0;
  const arrowsOut = mode === "load" || mode === "fail" ? press : mode === "shift" ? press : 0;
  const arrowsIn = mode === "fail" ? interpolate(local, [2.0, 3.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E }) : 0;
  const flow = mode === "leak" ? interpolate(local, [0.15, 2.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.6, 1) })
    : mode === "reverse" ? interpolate(local, [0.1, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E })
      : mode === "outward" ? interpolate(local, [0.1, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E }) : 0;
  const thick = mode === "reverse" ? 8 : 5;
  const holeY = cy + paneH * 0.22;
  const holeR = Math.max(7 * U, t * 0.22);
  const arrow = (x: number, y: number, len: number, col: string, k: number, dir = 1) => (
    <g opacity={k} key={`${x}-${y}-${len}`}>
      <line x1={x} y1={y} x2={x + len * dir * k} y2={y} stroke={col} strokeWidth={5} strokeLinecap="round" />
      <path d={`M${x + len * dir * k} ${y} l${-14 * dir} ${-10} M${x + len * dir * k} ${y} l${-14 * dir} ${10}`}
        stroke={col} strokeWidth={5} strokeLinecap="round" fill="none" />
    </g>
  );

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the cabin on the right, the thin air on the left: the only ground the section needs */}
      <rect x={cx} y={cy - paneH / 2 - 30 * U} width={W * 0.44} height={paneH + 60 * U} fill={rgba(theme.hero, 0.05)} />
      <text x={W * (wide ? 0.845 : 0.80)} y={cy - paneH / 2 - 54 * U} textAnchor="middle" fontFamily="CapBold"
        fontSize={capP(W, H, wide ? 34 : 26)} letterSpacing="0.3em" fill={rgba(theme.hero, 0.85)}>CABIN</text>
      <text x={W * (wide ? 0.135 : 0.20)} y={cy - paneH / 2 - 54 * U} textAnchor="middle" fontFamily="CapBold"
        fontSize={capP(W, H, wide ? 34 : 26)} letterSpacing="0.3em" fill={rgba(theme.moon3, 0.85)}>OUTSIDE</text>

      {/* the gap between the panes: a void that fills with pressure when the beat says so */}
      {second > 0.2 ? (
        <rect x={outerL + t} y={cy - paneH / 2} width={Math.max(0, gapW)} height={paneH}
          fill={rgba(theme.hero, 0.05 + 0.16 * (mode === "fill" ? interpolate(local, [0.2, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : flow * 0.5))} />
      ) : null}

      {/* the frame the panes sit in, in section: skin outside, reveal inside */}
      {[outerL - t * 1.7, innerL + t * 1.0].map((fx, i) => (
        <rect key={i} x={fx} y={cy - paneH / 2 - 18 * U} width={t * 0.7} height={paneH + 36 * U} rx={10 * U}
          fill={rgba("#2B3740", 0.96)} stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.85)} strokeWidth={3} />
      ))}

      {/* the outer pane: it bows outward under the load and cracks when it fails */}
      <g opacity={1}>
        <path d={`M${outerL + t} ${cy - paneH / 2} L${outerL - bulge} ${cy - paneH / 2} Q${outerL - bulge * 1.6} ${cy} ${outerL - bulge} ${cy + paneH / 2} L${outerL + t} ${cy + paneH / 2} Z`}
          fill={rgba("#4E7C93", 0.55)} stroke={rgba("#BFD6E4", 0.85)} strokeWidth={3} />
        <path d={`M${outerL + t * 0.45} ${cy - paneH / 2} L${outerL + t * 0.45} ${cy + paneH / 2}`} stroke={rgba("#DCEBFF", 0.25)} strokeWidth={2} />
      </g>

      {/* the inner pane, with the breather hole low in it */}
      {second > 0 ? (
        <g opacity={second}>
          <rect x={innerL} y={cy - paneH / 2} width={t} height={paneH} fill={rgba("#4E7C93", 0.55)} stroke={rgba("#BFD6E4", 0.85)} strokeWidth={3} />
          <rect x={innerL + t * 0.45} y={cy - paneH / 2} width={2} height={paneH} fill={rgba("#DCEBFF", 0.25)} />
          <circle cx={innerL + t / 2} cy={holeY} r={holeR} fill={rgba("#0A0F14", 0.95)} stroke={rgba(theme.hero, 0.9)} strokeWidth={2.5} />
        </g>
      ) : null}

      {/* the pressure load: five arrows on the outer pane only */}
      {arrowsOut > 0 ? (
        <g>
          {[-1, -0.5, 0, 0.5, 1].map((k, i) => {
            const y = cy + k * paneH * 0.32;
            return arrow(outerL - (wide ? 250 : 210) * U, y, (wide ? 130 : 110) * U, rgba(theme.hero, 0.9), arrowsOut, 1);
          })}
        </g>
      ) : null}
      {/* the load transferring to the inner pane once the outer one goes */}
      {arrowsIn > 0 ? (
        <g>
          {[-1, 0, 1].map((k) => {
            const y = cy + k * paneH * 0.26;
            return arrow(outerL + t + 6 * U, y, gapW - 6 * U, rgba(theme.hero, 0.9), arrowsIn, 1);
          })}
        </g>
      ) : null}

      {/* the crack in the outer pane */}
      {crack > 0 ? (
        <path d={`M${outerL + t / 2} ${cy - paneH * 0.30} l${12 * U} ${34 * U} l${-16 * U} ${40 * U} l${20 * U} ${44 * U}`}
          fill="none" stroke={rgba(theme.cream, 0.95 * crack)} strokeWidth={4} strokeLinecap="round" />
      ) : null}

      {/* the flow: cabin air through the hole into the gap, and the same line run backwards */}
      {flow > 0 && mode === "leak" ? (
        <path d={`M${innerL + t + (wide ? 230 : 190) * U} ${holeY} L${innerL + t} ${holeY} L${innerL + t / 2} ${holeY} L${outerL + t + 10 * U} ${holeY}`}
          fill="none" stroke={rgba(theme.cream, 0.9)} strokeWidth={thick} strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - flow)} />
      ) : null}
      {flow > 0 && mode === "reverse" ? (
        <path d={`M${innerL + t + (wide ? 230 : 190) * U} ${holeY} L${innerL + t} ${holeY} L${innerL + t / 2} ${holeY} L${outerL + t + 12 * U} ${holeY}`}
          fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={thick} strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - flow)} />
      ) : null}
      {/* the null result: lines leaving the cabin side and stopping dead, not blowing in */}
      {flow > 0 && mode === "outward" ? (
        <g>
          <g opacity={flow}>
            {[-1, 0, 1].map((k) => (
              <line key={k} x1={innerL + t / 2} y1={holeY} x2={W - (wide ? 120 : 64) * U - (wide ? 300 : 215) * U} y2={holeY + k * 46 * U}
                stroke={rgba(theme.cream, 0.78)} strokeWidth={4} strokeDasharray="12 12" />
            ))}
          </g>
          {/* the leaders ride the flow, but the label does not: it is at full strength within
              0.4 s of the beat opening, so it reads at any sampled frame. Cream at 0.96, the
              label size off capP, and a dark stroke behind it so it holds over the lit panel. */}
          <text x={W - (wide ? 120 : 64) * U} y={holeY + (wide ? 70 : 46) * U} textAnchor="end" fontFamily="CapBold"
            fontSize={capP(W, H, wide ? 32 : 26)} letterSpacing="0.18em"
            opacity={interpolate(local, [0.1, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            fill={rgba(theme.cream, 0.96)} stroke={rgba("#000000", 0.65)} strokeWidth={6} paintOrder="stroke">
            <tspan x={W - (wide ? 120 : 64) * U} dy={0}>NOT INTO</tspan>
            <tspan x={W - (wide ? 120 : 64) * U} dy={(wide ? 42 : 44) * U}>THE CABIN</tspan>
          </text>
        </g>
      ) : null}

      {/* the gap, measured: a dimension line that opens with the panes */}
      {mode === "gap" || mode === "fill" ? (
        <g opacity={second}>
          <line x1={outerL + t} y1={cy - paneH / 2 - 40 * U} x2={outerL + t + gapW} y2={cy - paneH / 2 - 40 * U} stroke={rgba(theme.cream, 0.8)} strokeWidth={3} />
          <line x1={outerL + t} y1={cy - paneH / 2 - 50 * U} x2={outerL + t} y2={cy - paneH / 2 - 30 * U} stroke={rgba(theme.cream, 0.8)} strokeWidth={3} />
          <line x1={outerL + t + gapW} y1={cy - paneH / 2 - 50 * U} x2={outerL + t + gapW} y2={cy - paneH / 2 - 30 * U} stroke={rgba(theme.cream, 0.8)} strokeWidth={3} />
          <text x={outerL + t + gapW / 2} y={cy - paneH / 2 - 62 * U} textAnchor="middle" fontFamily="CapBold"
            fontSize={capP(W, H, wide ? 32 : 26)} letterSpacing="0.28em" fill={rgba(theme.cream, 0.85)}>GAP</text>
        </g>
      ) : null}

      {/* the two panes named, so the load path is never ambiguous */}
      {second > 0 ? (
        <g opacity={second}>
          <text x={outerL + t - 4 * U} y={cy + paneH / 2 + 56 * U} textAnchor="end" fontFamily="CapBold"
            fontSize={capP(W, H, wide ? 32 : 26)} letterSpacing="0.24em" fill={rgba(theme.cream, 0.9)}>OUTER</text>
          <text x={innerL + t + 6 * U} y={cy + paneH / 2 + 56 * U} textAnchor="start" fontFamily="CapBold"
            fontSize={capP(W, H, wide ? 32 : 26)} letterSpacing="0.24em" fill={rgba(theme.cream, 0.9)}>INNER</text>
        </g>
      ) : null}
    </svg>
  );
};

/* ---------- beats 107-109, 113-114: the inner pane, close ----------
   One pane fills the frame in the dark and a hole the width of a pen tip sits in it.
   Everything about this passage is scale, so nothing else is in the frame but the pane,
   the hole, and whatever is brought alongside it to be measured against. */
type HoleMode = "hole" | "tip" | "moist" | "finger";

export const HolePane: React.FC<{ start: number; mode: HoleMode }> = ({ start, mode }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const cx = W / 2, cy = H * (wide ? 0.44 : 0.40);
  const S = (wide ? 720 : 820) * U;
  const r = (wide ? 20 : 17) * U;

  const appear = spring({ frame: Math.max(0, local - 0.25) * 30, fps: 30, config: { damping: 16, mass: 0.6, stiffness: 170 } });
  const tip = mode === "tip" ? interpolate(local, [0.15, 0.9, 1.7, 2.0], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: O }) : 0;
  const beads = mode === "moist" ? interpolate(local, [0.1, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.7, 1) }) : 0;
  const fog = mode === "moist" ? interpolate(local, [0.4, 2.2], [0.75, 0.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E }) : 0;
  const press = mode === "finger" ? interpolate(local, [0.1, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: O }) : 0;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="paneFace" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#2C4350" />
          <stop offset="52%" stopColor="#1A2C36" />
          <stop offset="100%" stopColor="#0B141A" />
        </linearGradient>
        <radialGradient id="paneLit" cx="34%" cy="26%" r="72%">
          <stop offset="0%" stopColor="rgba(200,220,232,0.30)" />
          <stop offset="60%" stopColor="rgba(150,180,200,0.06)" />
          <stop offset="100%" stopColor="rgba(120,150,170,0)" />
        </radialGradient>
        <radialGradient id="fogG" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="rgba(214,226,234,0.5)" />
          <stop offset="70%" stopColor="rgba(200,216,226,0.16)" />
          <stop offset="100%" stopColor="rgba(190,208,220,0)" />
        </radialGradient>
        <clipPath id="paneClip">
          <rect x={cx - S / 2} y={cy - S / 2} width={S} height={S} rx={10 * U} />
        </clipPath>
      </defs>
      <rect x={cx - S / 2} y={cy - S / 2} width={S} height={S} rx={10 * U} fill="url(#paneFace)"
        stroke={rgba(theme.cream, 0.3)} strokeWidth={3} />
      {/* the pane has an edge: a bevel just inside the frame and a shadow under it */}
      <rect x={cx - S / 2 + 9 * U} y={cy - S / 2 + 9 * U} width={S - 18 * U} height={S - 18 * U} rx={6 * U}
        fill="none" stroke={rgba("#DCEBFF", 0.16)} strokeWidth={3} />
      <rect x={cx - S / 2 + 14 * U} y={cy - S / 2 + 14 * U} width={S - 28 * U} height={S - 28 * U} rx={4 * U}
        fill="none" stroke={rgba("#000000", 0.35)} strokeWidth={2} />
      <g clipPath="url(#paneClip)">
        <rect x={cx - S / 2} y={cy - S / 2} width={S} height={S} fill="url(#paneLit)" />
        {/* the fog band that the breather hole is there to lift */}
        {mode === "moist" ? (
          <ellipse cx={cx} cy={cy + S * 0.16} rx={S * 0.52} ry={S * 0.22} fill="url(#fogG)" opacity={fog} />
        ) : null}
      </g>
      {/* the hole */}
      <circle cx={cx} cy={cy} r={r * appear} fill={rgba("#05080A", 0.98)} stroke={rgba(theme.hero, 0.9)} strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r={(r + 5 * U) * appear} fill="none" stroke={rgba(theme.cream, 0.28)} strokeWidth={1.5} />

      {/* the pen tip, brought alongside for scale and taken away again */}
      {tip > 0 ? (
        <g opacity={tip} transform={`translate(${cx + (S * 0.62) * (1 - tip) + (wide ? 150 : 120) * U * (1 - tip)} 0)`}>
          <path d={`M${cx + r + 6 * U} ${cy} L${cx + r + (wide ? 96 : 78) * U} ${cy - (wide ? 13 : 11) * U} L${cx + r + (wide ? 210 : 170) * U} ${cy - (wide ? 9 : 8) * U} L${cx + r + (wide ? 210 : 170) * U} ${cy + (wide ? 9 : 8) * U} L${cx + r + (wide ? 96 : 78) * U} ${cy + (wide ? 13 : 11) * U} L${cx + r + 6 * U} ${cy} Z`}
            fill={rgba("#0B1116", 0.96)} stroke={rgba(theme.cream, 0.85)} strokeWidth={3} />
          <text x={cx + r + (wide ? 118 : 96) * U} y={cy - (wide ? 40 : 34) * U} fontFamily="CapBold"
            fontSize={capP(W, H, wide ? 32 : 26)} letterSpacing="0.24em" fill={rgba(theme.cream, 0.8)}>PEN TIP</text>
        </g>
      ) : null}

      {/* moisture leaving through the hole: beads on the cabin face travelling out */}
      {beads > 0 ? (
        <g>
          {Array.from({ length: 7 }, (_, i) => {
            const k = i / 6;
            const t0 = Math.max(0, beads * 1.15 - k * 0.35);
            const x = cx + r + 10 * U + t0 * (wide ? 300 : 250) * U;
            const y = cy + (i - 3) * 26 * U + Math.sin(t0 * 6 + i) * 6 * U;
            return <circle key={i} cx={x} cy={y} r={(3 + (i % 3)) * U} fill={rgba("#CFE2EC", 0.75 * Math.min(1, t0 * 3))} />;
          })}
        </g>
      ) : null}

      {/* the fingertip: a rounded finger pressed over the hole from the cabin side, and
          nothing happens, which is the whole point of the beat */}
      {press > 0 ? (
        <g opacity={press} transform={`translate(${(1 - press) * (wide ? 220 : 180) * U} 0)`}>
          <ellipse cx={cx + r + 8 * U} cy={cy + (wide ? 8 : 6) * U} rx={(wide ? 26 : 22) * U} ry={(wide ? 20 : 17) * U}
            fill={rgba("#000000", 0.45)} />
          <rect x={cx + r + 4 * U} y={cy - (wide ? 66 : 56) * U} width={(wide ? 330 : 280) * U} height={(wide ? 132 : 112) * U}
            rx={(wide ? 62 : 52) * U} fill={rgba("#1E262C", 0.98)} stroke={rgba(theme.cream, 0.45)} strokeWidth={3} />
          <rect x={cx + r + 4 * U} y={cy - (wide ? 66 : 56) * U} width={(wide ? 120 : 100) * U} height={(wide ? 132 : 112) * U}
            rx={(wide ? 62 : 52) * U} fill={rgba("#39454D", 0.55)} />
          <text x={cx + r + (wide ? 150 : 128) * U} y={cy - (wide ? 92 : 78) * U} fontFamily="CapBold"
            fontSize={capP(W, H, wide ? 30 : 24)} letterSpacing="0.22em" fill={rgba(theme.cream, 0.7)}>FINGER</text>
        </g>
      ) : null}
    </svg>
  );
};

/* ---------- beat 109: the hole gets its name, and its two jobs ---------- */
export const HoleLabel: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const { fps } = useVideoConfig();
  const cy = H * (wide ? 0.36 : 0.30);
  const drop = spring({ frame: Math.max(0, local - 0.15) * fps, fps, config: { damping: 16, mass: 0.6, stiffness: 170 } });
  const one = interpolate(local, [1.0, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: O });
  const two = interpolate(local, [1.5, 2.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: O });
  const holeY = cy + (wide ? 200 : 190) * U;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <g opacity={Math.min(1, drop * 1.2)} transform={`translate(0 ${(1 - drop) * 22 * U})`}>
        <text x={W / 2} y={cy} textAnchor="middle" fontFamily="CapXBold" fontSize={capP(W, H, wide ? 92 : 76)}
          letterSpacing="-0.01em" fill={rgba(theme.hero, 0.98)}>BREATHER HOLE</text>
      </g>
      <line x1={W / 2} y1={cy + 26 * U} x2={W / 2} y2={holeY - 26 * U} stroke={rgba(theme.cream, 0.45)} strokeWidth={3} strokeDasharray="8 10" />
      <circle cx={W / 2} cy={holeY} r={16 * U} fill={rgba("#05080A", 0.98)} stroke={rgba(theme.cream, 0.9)} strokeWidth={3} />
      {[{ x: -1, o: one, n: "1" }, { x: 1, o: two, n: "2" }].map((m) => (
        <g key={m.n} opacity={m.o} transform={`translate(${m.x * (wide ? 300 : 250) * U} 0)`}>
          <circle cx={W / 2} cy={holeY + (wide ? 110 : 96) * U} r={26 * U} fill="none" stroke={rgba(theme.hero, 0.9)} strokeWidth={3} />
          <text x={W / 2} y={holeY + (wide ? 120 : 106) * U} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 36 : 30)}
            fill={rgba(theme.hero, 0.95)}>{m.n}</text>
        </g>
      ))}
    </svg>
  );
};

/* ---------- beats 118-120: the shape, drawn alone ----------
   The outline draws itself, the corners settle at their radius, and then a circle is put
   inside the same frame so the corners it wastes can be shaded. */
type OutlineMode = "draw" | "settle" | "waste";

export const Outline: React.FC<{ start: number; mode: OutlineMode }> = ({ start, mode }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const cy = H * (wide ? 0.44 : 0.38);
  const ww = (wide ? 720 : 620) * U, wh = ww * 0.8434;
  const x = W / 2 - ww / 2, y = cy - wh / 2;

  const draw = mode === "draw" ? interpolate(local, [0.1, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E })
    : mode === "settle" ? 1 : 1;
  const settle = mode === "settle" ? interpolate(local, [0.1, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E }) : 1;
  const r = ww * 0.1807 * settle;
  const circ = mode === "waste" ? interpolate(local, [0.1, 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: O }) : 0;
  const waste = mode === "waste" ? interpolate(local, [1.0, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E }) : 0;
  const cr = Math.min(ww, wh) / 2;
  const path = roundRect(x, y, ww, wh, r);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <path d={path} fill={rgba(theme.cool, 0.10)} stroke={rgba(theme.cream, 0.92)} strokeWidth={6}
        strokeDasharray="4000" strokeDashoffset={4000 * (1 - draw)} strokeLinejoin="round" />
      {/* the frame the circle is compared against */}
      <rect x={x} y={y} width={ww} height={wh} fill="none" stroke={rgba(theme.cream, 0.22)} strokeWidth={2} />
      {circ > 0 ? (
        <g opacity={circ}>
          <circle cx={W / 2} cy={cy} r={cr} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={5} strokeDasharray="2400" strokeDashoffset={2400 * (1 - circ)} />
          {/* the four corners a circle cannot use */}
          {[[x, y], [x + ww, y], [x, y + wh], [x + ww, y + wh]].map(([px, py], i) => (
            <g key={i} opacity={waste}>
              <rect x={px < W / 2 ? x : x + ww - ww * 0.14} y={py < cy ? y : y + wh - wh * 0.14}
                width={ww * 0.14} height={wh * 0.14} fill={rgba(theme.hero, 0.30)} />
            </g>
          ))}
        </g>
      ) : null}
      {waste > 0 ? (
        <text x={W / 2} y={y + wh + (wide ? 96 : 84) * U} textAnchor="middle" fontFamily="CapBold"
          fontSize={capP(W, H, wide ? 36 : 28)} letterSpacing="0.26em" fill={rgba(theme.hero, 0.9 * waste)}>WASTED</text>
      ) : null}
    </svg>
  );
};
