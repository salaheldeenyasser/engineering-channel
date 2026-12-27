import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, Label, Num, NumUnit, SheetDefs, useCanvas } from "../ep1/kit";
import { capP, unit, roundRect } from "../ep1/geom";
import { Comet } from "../ep1/Side";

/* ---------- minute 2, the frames that are not the section ----------
   Each one is a pure component of local time and canvas, and every size comes off
   unit() or capP() so the portrait cut is the same drawing at phone size. */

const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps - start;
};

/* ---------- beat 22: decades of cycles on one strip ---------- */
export const YearsStrip: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const x0 = W * 0.11, x1 = wide ? W * 0.90 : W * 0.89;
  const y = H * (wide ? 0.46 : 0.44);
  const Y0 = 1900, Y1 = 1960;
  const px = (yr: number) => x0 + ((x1 - x0) * (yr - Y0)) / (Y1 - Y0);
  const arrive = interpolate(local, [0.1, 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
  const mark = interpolate(local, [1.3, 2.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <line x1={x0} y1={y} x2={x0 + (x1 - x0) * arrive} y2={y} stroke={rgba(theme.cream, 0.65)} strokeWidth={3} />
      {/* every year from 1900, packed tighter and tighter as the marks come in */}
      {Array.from({ length: Y1 - Y0 + 1 }, (_, i) => {
        const yr = Y0 + i;
        const k = (yr - Y0) / (Y1 - Y0);
        if (k > arrive) return null;
        const big = yr % 10 === 0;
        return (
          <g key={yr}>
            <line x1={px(yr)} y1={y} x2={px(yr)} y2={y + (big ? (wide ? 46 : 30) : (wide ? 22 : 14)) * U} stroke={rgba(theme.cream, big ? 0.85 : 0.45)} strokeWidth={big ? 3 : 2} />
            {big ? <text x={px(yr)} y={y + (wide ? 96 : 62) * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 40 : 26)} fill={rgba(theme.cream, 0.85)}>{yr}</text> : null}
          </g>
        );
      })}
      {/* the year the caption names */}
      <g opacity={mark}>
        <line x1={px(1950)} y1={y - (wide ? 100 : 66) * U} x2={px(1950)} y2={y + (wide ? 46 : 34) * U} stroke={rgba(theme.hero, 0.95)} strokeWidth={4} />
        <text x={px(1950)} y={y - (wide ? 124 : 84) * U} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 84 : 54)} fill={rgba(theme.hero, 0.98)}>1950</text>
      </g>
    </svg>
  );
};

/* ---------- beat 24: piston airliners low, the jet above ---------- */
export const Altitudes: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const x0 = wide ? W * 0.12 : W * 0.10;
  const yLow = H * (wide ? 0.60 : 0.55), yHigh = H * (wide ? 0.26 : 0.24);
  const climb = interpolate(local, [0.2, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
  const len = (wide ? 440 : 320) * U;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* two altitude rules, the low one under the propeller aircraft, the high one under the jet */}
      {[{ y: yLow, l: "10,000" }, { y: yHigh, l: "35,000" }].map((r, i) => (
        <g key={i}>
          <line x1={x0} y1={r.y} x2={W - x0} y2={r.y} stroke={rgba(theme.cream, 0.22)} strokeWidth={2} strokeDasharray="8 10" />
          <text x={x0 + 16 * U} y={r.y - 18 * U} textAnchor="start" fontFamily="CapBold" fontSize={capP(W, H, wide ? 44 : 30)} fill={rgba(theme.cream, 0.6)}>{r.l}</text>
        </g>
      ))}
      {/* the propeller airliner holds low */}
      <g transform={`translate(${W * 0.5 - len / 2} ${yLow - 26 * U})`}>
        <Comet len={len} fill={rgba("#B9C6CF", 0.9)} windows cockpit={false} />
        <line x1={-len * 0.5} y1={-len * 0.19} x2={-len * 0.5} y2={len * 0.19} stroke={rgba("#D6E4EC", 0.85)} strokeWidth={5} strokeLinecap="round" />
        <line x1={-len * 0.5} y1={0} x2={-len * 0.42} y2={0} stroke={rgba("#D6E4EC", 0.85)} strokeWidth={5} />
      </g>
      {/* the jet climbs past it and holds at its own rule */}
      <g transform={`translate(${W * 0.5 - (len * 0.9) / 2} ${yLow - 26 * U + (yHigh - yLow) * climb})`}>
        <Comet len={len * 0.9} fill={rgba("#DCE6EC", 0.95)} cockpit={false} hi="#FFFFFF" />
      </g>
    </svg>
  );
};

/* ---------- beat 25: a slack section, then the Comet ---------- */
export const Softer: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const cut = local >= 1.9;   // the shot list asks for a cut inside this beat
  const slack = interpolate(local, [0, 1.6], [1, 0.72], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const inC = interpolate(local, [1.9, 2.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {!cut ? (
        <g transform={`translate(${W / 2} ${H * (wide ? 0.48 : 0.44)}) scale(${slack * (wide ? 2.3 : 1)})`}>
          <circle r={240 * U} fill="none" stroke={rgba(theme.cream, 0.5)} strokeWidth={5} strokeDasharray="10 8" />
          <circle r={228 * U} fill={rgba("#141C22", 0.85)} />
          {Array.from({ length: 4 }, (_, r) =>
            [-0.6, -0.4, -0.2, 0.2, 0.4, 0.6].map((x, i) => (
              <rect key={`${r}${i}`} x={x * 240 * U - 40 * U} y={240 * U * 0.55 - r * 90 * U} width={78 * U} height={70 * U} rx={8 * U}
                fill={rgba("#7A3B31", 0.55)} />
            ))
          )}
        </g>
      ) : (
        <g opacity={inC} transform={`translate(${W * 0.5 - (wide ? 450 : 280) * U} ${H * (wide ? 0.48 : 0.42)})`}>
          <Comet len={(wide ? 900 : 560) * U} fill={rgba("#DCE6EC", 0.95)} hi="#FFFFFF" />
          <text x={(wide ? 450 : 280) * U} y={(wide ? -210 : -150) * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 48 : 36)} letterSpacing="0.26em"
            fill={rgba(theme.cream, 0.92)} stroke="rgba(6,10,14,0.8)" strokeWidth={5} paintOrder="stroke" strokeLinejoin="round">DE HAVILLAND COMET</text>
        </g>
      )}
    </svg>
  );
};

/* ---------- beat 26: the first jet airliner, and the date ---------- */
export const FirstJet: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const roll = interpolate(local, [0.1, 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const date = spring({ frame: (local - 1.4) * 30, fps: 30, config: { damping: 15, mass: 0.7, stiffness: 150 } });
  const bandY = H * (wide ? 0.66 : 0.60);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the runway band */}
      {/* the runway runs inside the frame in the wide cut; at full width its end dots sat 24 px
          from the left edge, which read as clipped even though nothing was */}
      {/* the runway runs inside the frame in both cuts: full width put its end dots 14 px from
          the portrait edge, which reads as clipped at phone size */}
      <rect x={W * 0.06} y={bandY} width={W * 0.88} height={4} fill={rgba(theme.cream, 0.18)} />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={W * 0.06 + i * ((W * 0.88) / 14)} cy={bandY + 2} r={3} fill={rgba("#FFE9B8", 0.6)} />
      ))}
      <g transform={`translate(${W * (0.18 + (wide ? 0.34 : 0.26) * roll)} ${bandY - 54 * U})`}>
        <Comet len={(wide ? 680 : 480) * U} fill={rgba("#DCE6EC", 0.95)} hi="#FFFFFF" />
      </g>
      {/* the date, settled above */}
      <g opacity={Math.min(1, date * 1.2)} transform={`translate(0 ${(1 - date) * 24})`}>
        <text x={W / 2} y={H * (wide ? 0.155 : 0.24)} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 40 : 34)} letterSpacing="0.3em"
          fill={rgba(theme.cream, 0.6)}>FIRST PASSENGER FLIGHT</text>
        <text x={W / 2} y={H * (wide ? 0.30 : 0.31)} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 116 : 84)}
          fill={rgba(theme.hero, 0.98)}>2 MAY 1952</text>
      </g>
    </svg>
  );
};

/* ---------- beat 27: London to Johannesburg ---------- */
export const Route: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const ax0 = W * (wide ? 0.22 : 0.18), ay0 = H * (wide ? 0.34 : 0.30);
  const ax1 = W * (wide ? 0.78 : 0.80), ay1 = H * (wide ? 0.62 : 0.58);
  const draw = interpolate(local, [0.15, 2.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const rl = Math.hypot(ax1 - ax0, ay1 - ay0);
  const cx = ax0 + (ax1 - ax0) * draw, cy = ay0 + (ay1 - ay0) * draw;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <line x1={ax0} y1={ay0} x2={cx} y2={cy} stroke={rgba(theme.hero, 0.9)} strokeWidth={5} strokeLinecap="round" />
      {[{ x: ax0, y: ay0, l: "LONDON" }, { x: ax1, y: ay1, l: "JOHANNESBURG" }].map((p, i) => (
        <g key={i} opacity={i === 0 ? 1 : interpolate(draw, [0.85, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          <circle cx={p.x} cy={p.y} r={10 * U} fill={rgba(theme.cream, 0.95)} />
          {/* the label sits beside its dot, not on top of the line */}
          <text x={p.x + (i === 0 ? 20 : -20) * U} y={p.y + (i === 0 ? -26 : 58) * U} textAnchor={i === 0 ? "start" : "end"} fontFamily="CapBold" fontSize={capP(W, H, 34)} letterSpacing="0.18em"
            fill={rgba(theme.cream, 0.9)}>{p.l}</text>
        </g>
      ))}
      {/* the aircraft on the line */}
      <g transform={`translate(${cx} ${cy - 18 * U})`}>
        <Comet len={(wide ? 150 : 180) * U} fill={rgba("#EAF2F7", 0.95)} cockpit={false} />
      </g>
    </svg>
  );
};

/* ---------- beat 28: the window row lighting up ---------- */
export const WindowRow: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const N = 9;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <g transform={`translate(${W / 2} ${H * (wide ? 0.46 : 0.44)})`}>
        {/* the fuselage skin, so the windows are openings in something rather than floating boxes */}
        <rect x={(wide ? -W * 0.44 : -410 * U)} y={-104 * U} width={(wide ? W * 0.88 : 820 * U)} height={208 * U} rx={64 * U} fill={rgba("#2A333B", 0.98)}
          stroke={rgba("#D6E4EC", 0.5)} strokeWidth={3} />
        <rect x={(wide ? -W * 0.44 : -410 * U)} y={-104 * U} width={(wide ? W * 0.88 : 820 * U)} height={208 * U} rx={64 * U} fill="none" stroke={rgba(theme.hero, 0.12)} strokeWidth={10} />
        {Array.from({ length: N }, (_, i) => {
          const on = interpolate(local, [0.25 + i * 0.13, 0.45 + i * 0.13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const x = ((wide ? -400 : -300) + i * (wide ? 100 : 74)) * U;
          return (
            <rect key={i} x={x} y={-34 * U} width={46 * U} height={68 * U} rx={20 * U}
              fill={rgba(on > 0.02 ? "#F6E7C4" : "#0A0F14", 0.35 + 0.6 * on)} stroke={rgba(theme.cream, 0.45)} strokeWidth={2.5} />
          );
        })}
        {/* one rivet row under the windows: the only thing in the frame with a known size */}
        {Array.from({ length: 41 }, (_, i) => (
          <circle key={i} cx={(wide ? -550 : -400) * U + i * (wide ? 27 : 20) * U} cy={78 * U} r={3 * U} fill={rgba(theme.cream, 0.35)} />
        ))}
      </g>
    </svg>
  );
};

/* ---------- beat 29: the glass grows, the metal between narrows ---------- */
export const GlassGrows: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const g = interpolate(local, [0.15, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const winW = ((wide ? 240 : 170) + 90 * g) * U, winH = ((wide ? 170 : 120) + 40 * g) * U, pitch = ((wide ? 430 : 300) - 60 * g) * U;
  const y = H * (wide ? 0.44 : 0.42);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <rect x={-40} y={y - winH / 2 - 40 * U} width={W + 80} height={winH + 80 * U} fill={rgba("#1A232B", 0.9)} />
      {[-1, 0, 1].map((i) => (
        <g key={i} transform={`translate(${W / 2 + i * pitch} ${y})`}>
          <rect x={-winW / 2} y={-winH / 2} width={winW} height={winH} rx={22 * U} fill={rgba("#0A1016", 0.95)} stroke={rgba(theme.cream, 0.85)} strokeWidth={4} />
          <rect x={-winW / 2 + 8 * U} y={-winH / 2 + 8 * U} width={winW - 16 * U} height={winH - 16 * U} rx={16 * U} fill={rgba("#8FB3CC", 0.18)} />
        </g>
      ))}
      {/* the metal left between them, named */}
      <g opacity={interpolate(local, [0.6, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        {[-0.5, 0.5].map((k, i) => (
          <line key={i} x1={W / 2 + k * pitch} y1={y + winH / 2 + 30 * U} x2={W / 2 + k * pitch} y2={y + winH / 2 + 74 * U}
            stroke={rgba(theme.hero, 0.9)} strokeWidth={4} />
        ))}
        <text x={W / 2} y={y + winH / 2 + 110 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, 30)} letterSpacing="0.2em"
          fill={rgba(theme.hero, 0.9)}>LESS METAL</text>
        {Array.from({ length: 8 }, (_, i) =>
          [-1, 1].map((side) => (
            <circle key={`${i}${side}`} cx={W / 2 + side * (pitch * 0.5) - 7 * U + i * 2 * U}
              cy={y - winH / 2 + 10 * U + i * ((winH - 20 * U) / 7)} r={2.6 * U} fill={rgba(theme.cream, 0.3)} />
          ))
        )}
      </g>
    </svg>
  );
};

/* ---------- beat 30: the radius tightening in three steps ---------- */
export const Radius: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const steps = [76, 52, 30];
  const k = local < 0.9 ? 0 : local < 1.6 ? 1 : 2;
  const r = interpolate(local, [k * 0.6, k * 0.6 + 0.35], [steps[Math.max(0, k - 1)], steps[k]], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const S = (wide ? 740 : 560) * U;
  const x = W / 2, y = H * (wide ? 0.50 : 0.44);
  const rr = r * U * (wide ? 2.2 : 1.6);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <path d={`M${x - S / 2} ${y - S / 2 + rr} L${x - S / 2} ${y + S / 2} L${x + S / 2} ${y + S / 2} L${x + S / 2} ${y - S / 2 + rr}`} fill="none"
        stroke={rgba(theme.cream, 0.35)} strokeWidth={4} />
      <path d={roundRect(x - S / 2, y - S / 2, S, S, rr)} fill="none" stroke={rgba(theme.cream, 0.95)} strokeWidth={7} />
      {/* the radius read-out was hard to pick up against the outline at phone size: bigger,
          and stroked dark so it holds its edge on the bright line behind it */}
      <text x={x} y={y + S / 2 - (wide ? 64 : 44) * U} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 104 : 78)}
        fill={rgba(theme.hero, 1)} stroke="rgba(6,10,14,0.85)" strokeWidth={wide ? 8 : 6} paintOrder="stroke" strokeLinejoin="round">
        R {Math.round(r)} mm
      </text>
    </svg>
  );
};

/* ---------- beat 31: the stress gathering at the corner ---------- */
export const StressCorner: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const S = (wide ? 760 : 600) * U;
  const x = W / 2, y = H * (wide ? 0.50 : 0.42);
  const rr = (wide ? 80 : 60) * U;
  const crowd = interpolate(local, [0.2, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <path d={roundRect(x - S / 2, y - S / 2, S, S, rr)} fill="none" stroke={rgba(theme.cream, 0.9)} strokeWidth={7} />
      {/* the field: arcs crowded into the corner, tighter as it gathers */}
      {Array.from({ length: 7 }, (_, i) => {
        const t = i / 6;
        const rad = (rr + 26 * U + t * 150 * U) * (0.55 + 0.45 * crowd);
        return (
          <path key={i} d={`M${x - S / 2} ${y - S / 2 + rad} A${rad} ${rad} 0 0 0 ${x - S / 2 + rad} ${y - S / 2}`}
            fill="none" stroke={rgba(theme.hero, (0.85 - t * 0.5) * crowd)} strokeWidth={3} />
        );
      })}
    </svg>
  );
};

/* ---------- beat 32: glass and metal trading ---------- */
export const Trade: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const g = interpolate(local, [0.1, 1.8], [0.35, 0.72], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const barW = (wide ? 320 : 220) * U;
  const baseY = H * (wide ? 0.66 : 0.55), topY = H * (wide ? 0.20 : 0.24);
  const x1 = W / 2 - barW * 0.75, x2 = W / 2 + barW * 0.75;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <line x1={W * 0.18} y1={baseY} x2={W * 0.82} y2={baseY} stroke={rgba(theme.cream, 0.35)} strokeWidth={3} />
      <rect x={x1 - barW / 2} y={baseY - (baseY - topY) * g} width={barW} height={(baseY - topY) * g} fill={rgba("#8FB3CC", 0.55)} stroke={rgba(theme.cream, 0.8)} strokeWidth={3} />
      <rect x={x2 - barW / 2} y={baseY - (baseY - topY) * (1 - g)} width={barW} height={(baseY - topY) * (1 - g)} fill={rgba(theme.hero, 0.35)} stroke={rgba(theme.hero, 0.85)} strokeWidth={3} />
      <text x={x1} y={baseY + (wide ? 72 : 52) * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 44 : 32)} letterSpacing="0.2em" fill={rgba(theme.cream, 0.85)}>GLASS</text>
      <text x={x2} y={baseY + (wide ? 72 : 52) * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 44 : 32)} letterSpacing="0.2em" fill={rgba(theme.hero, 0.9)}>METAL</text>
    </svg>
  );
};
