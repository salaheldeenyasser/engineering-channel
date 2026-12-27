import React from "react";
import { interpolate, spring, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, useCanvas } from "../ep1/kit";
import { capP, unit } from "../ep1/geom";
import { Comet } from "../ep1/Side";
import { Floor, StormDefs, coastPath, useLocal } from "./parts4";

/* ---------- minute 4, second half: grounded, searched, grounded again ---------- */

/* ---------- beat 57: thirty-five people, and the fleet on the ground ---------- */
export const Grounded: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const { fps } = useVideoConfig();
  const s = spring({ frame: (local - 0.08) * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });
  const park = interpolate(local, [0.55, 1.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });

  const numSize = capP(W, H, wide ? 200 : 146);
  const ny = H * (wide ? 0.32 : 0.245);
  const groundY = H * (wide ? 0.72 : 0.505);
  const len = (wide ? 400 : 310) * U;
  const slots = wide ? [0.25, 0.50, 0.75] : [0.26, 0.50, 0.74];

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <g opacity={Math.min(1, s * 1.2)} transform={`translate(0 ${(1 - s) * 22})`}>
        <text x={W / 2} y={ny} textAnchor="middle" fontFamily="NumAnton" fontSize={numSize} fill={rgba(theme.cream, 0.97)}>35</text>
        <text x={W / 2} y={ny + capP(W, H, wide ? 40 : 34)} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 38 : 32)}
          letterSpacing="0.34em" fill={rgba(theme.cream, 0.62)}>PEOPLE</text>
      </g>
      {/* the ground they are parked on */}
      <line x1={W * 0.07} y1={groundY} x2={W * 0.93} y2={groundY} stroke={rgba(theme.cream, 0.30)} strokeWidth={3} />
      {slots.map((f, i) => {
        const k = interpolate(park, [i * 0.22, 0.55 + i * 0.22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
        const y = groundY - 40 * U - (1 - k) * H * 0.09;
        return (
          <g key={i} transform={`translate(${W * f - len / 2} ${y})`} opacity={0.35 + 0.65 * k}>
            <Comet len={len} fill={rgba("#C7D4DD", 0.92)} cockpit={false} windows />
            {/* the shadow on the ground, so a parked aircraft is on it and not above it */}
            <ellipse cx={len * 0.5} cy={34 * U + 6 * U} rx={len * 0.44} ry={6 * U} fill={rgba("#000000", 0.5)} />
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- beat 58: the seabed, dragged ---------- */
export const Seabed: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  /* the sweep moves the pattern, not the frame: the band is the object, so the grid has to
     stay inside it. At half a band's width the right-hand column ran off the edge of the
     picture and that was the tightest margin in the minute. */
  const sweep = interpolate(local, [0.10, 2.00], [-0.16, 0.16], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const inS = interpolate(local, [0.0, 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bandTop = H * (wide ? 0.30 : 0.275), bandBot = H * (wide ? 0.72 : 0.545);
  const x0 = W * (wide ? 0.10 : 0.08), x1 = W * (wide ? 0.90 : 0.92);
  const cols = 13, rows = 4;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <StormDefs />
      <defs>
        <clipPath id="seaBandClip">
          <rect x={x0} y={bandTop} width={x1 - x0} height={bandBot - bandTop} />
        </clipPath>
      </defs>
      {/* the water */}
      <rect x={x0} y={bandTop} width={x1 - x0} height={bandBot - bandTop} fill="url(#seaBand)" opacity={inS} />
      {/* the moon on the water, so the grid has something to look at */}
      <g opacity={inS}>
        <ellipse cx={W * (wide ? 0.70 : 0.66)} cy={bandTop + 18 * U} rx={W * 0.075} ry={bandBot - bandTop} fill="url(#moonTrack)" />
        {[0.12, 0.32, 0.52, 0.72, 0.9].map((k, i) => (
          <ellipse key={i} cx={W * (wide ? 0.70 : 0.66) + Math.sin(local * 1.6 + i) * 6 * U} cy={bandTop + (bandBot - bandTop) * k}
            rx={(W * 0.075) * (1 - k * 0.5)} ry={4.4 * U} fill={rgba("#E8EFF4", 0.26 - k * 0.04)} />
        ))}
      </g>
      {/* the search grid, sweeping: the whole pattern moves, so it reads as a pass and not a map */}
      <g opacity={inS} clipPath="url(#seaBandClip)">
        <g transform={`translate(${sweep * (x1 - x0)} 0)`}>
        {Array.from({ length: cols }, (_, i) => {
          const x = x0 + ((x1 - x0) * i) / (cols - 1);
          return <line key={`v${i}`} x1={x} y1={bandTop} x2={x} y2={bandBot} stroke={rgba(theme.cream, 0.18)} strokeWidth={2} />;
        })}
        {Array.from({ length: rows + 1 }, (_, i) => {
          const y = bandTop + ((bandBot - bandTop) * i) / rows;
          return <line key={`h${i}`} x1={x0} y1={y} x2={x1} y2={y} stroke={rgba(theme.cream, 0.18)} strokeWidth={2} />;
        })}
        </g>
      </g>
      {/* the leading edge of the pass, the one gold object */}
      <line x1={x0 + (x1 - x0) * (0.5 + sweep * 0.32)} y1={bandTop} x2={x0 + (x1 - x0) * (0.5 + sweep * 0.32)} y2={bandBot}
        stroke={rgba(theme.hero, 0.55)} strokeWidth={3} />
      <line x1={x0} y1={bandTop} x2={x1} y2={bandTop} stroke={rgba(theme.cream, 0.34)} strokeWidth={3} />
      <line x1={x0} y1={bandBot} x2={x1} y2={bandBot} stroke={rgba(theme.cream, 0.34)} strokeWidth={3} />
      {/* the year's months passing under the sweep */}
      <g opacity={inS}>
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={x0 + ((x1 - x0) * i) / 11} y1={bandBot + 6 * U} x2={x0 + ((x1 - x0) * i) / 11} y2={bandBot + (i % 3 === 0 ? 22 : 13) * U}
            stroke={rgba(theme.cream, 0.34)} strokeWidth={2} />
        ))}
        <text x={x0} y={bandBot + 52 * U} fontFamily="CapBold" fontSize={capP(W, H, wide ? 30 : 26)} letterSpacing="0.24em"
          fill={rgba(theme.cream, 0.55)}>1954</text>
      </g>
    </svg>
  );
};

/* ---------- beat 59: nothing found, and the date ---------- */
export const NoFault: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const { fps } = useVideoConfig();
  const close = interpolate(local, [0.15, 1.70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const fade = interpolate(local, [1.20, 1.95], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = spring({ frame: (local - 1.75) * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });

  const bandTop = H * (wide ? 0.30 : 0.275), bandBot = H * (wide ? 0.72 : 0.545);
  const x0 = W * (wide ? 0.10 : 0.07), x1 = W * (wide ? 0.90 : 0.93);
  const cx = (x0 + x1) / 2, cy = (bandTop + bandBot) / 2;
  const squeeze = 1 - 0.86 * close;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {/* the grid closes on itself with nothing marked in it */}
      <g opacity={fade}>
        {Array.from({ length: 13 }, (_, i) => {
          const x = x0 + ((x1 - x0) * i) / 12;
          return <line key={`v${i}`} x1={cx + (x - cx) * squeeze} y1={cy + (bandTop - cy) * squeeze}
            x2={cx + (x - cx) * squeeze} y2={cy + (bandBot - cy) * squeeze} stroke={rgba(theme.cream, 0.20)} strokeWidth={2} />;
        })}
        {Array.from({ length: 5 }, (_, i) => {
          const y = bandTop + ((bandBot - bandTop) * i) / 4;
          return <line key={`h${i}`} x1={cx + (x0 - cx) * squeeze} y1={cy + (y - cy) * squeeze}
            x2={cx + (x1 - cx) * squeeze} y2={cy + (y - cy) * squeeze} stroke={rgba(theme.cream, 0.20)} strokeWidth={2} />;
        })}
      </g>
      <Floor y={H * (wide ? 0.80 : 0.575)} opacity={Math.min(1, s * 1.2)} />
      <g opacity={Math.min(1, Math.max(0, s) * 1.2)} transform={`translate(0 ${(1 - Math.max(0, s)) * 20})`}>
        <text x={W / 2} y={H * (wide ? 0.24 : 0.185)} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 42 : 34)}
          letterSpacing="0.30em" fill={rgba(theme.cream, 0.66)}>TWENTY-THIRD OF MARCH</text>
        <text x={W / 2} y={H * (wide ? 0.44 : 0.335)} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 190 : 140)}
          fill={rgba(theme.hero, 0.98)}>1954</text>
        <text x={W / 2} y={H * (wide ? 0.53 : 0.415)} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 34 : 28)}
          letterSpacing="0.28em" fill={rgba(theme.cream, 0.58)}>NO FAULT FOUND</text>
      </g>
    </svg>
  );
};

/* ---------- beat 60: back in the air ---------- */
export const FleetBack: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const lift = interpolate(local, [0.20, 2.30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });

  const groundY = H * (wide ? 0.78 : 0.545);
  const len = (wide ? 440 : 330) * U;
  const slots = wide ? [0.24, 0.50, 0.76] : [0.25, 0.50, 0.75];
  const rise = wide ? 0.20 : 0.15;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <line x1={W * 0.07} y1={groundY} x2={W * 0.93} y2={groundY} stroke={rgba(theme.cream, 0.28)} strokeWidth={3} />
      {slots.map((f, i) => {
        const k = interpolate(lift, [i * 0.16, 0.55 + i * 0.16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
        const y = groundY - 30 * U - k * H * rise;
        return (
          <g key={i}>
            {/* the climb each one leaves behind, so the lift is a path and not a float */}
            <line x1={W * f - len * 0.2} y1={groundY - 26 * U} x2={W * f - len * 0.2 + k * len * 0.4} y2={y - 20 * U}
              stroke={rgba(theme.hero, 0.55 * k)} strokeWidth={3} strokeDasharray="12 10" strokeLinecap="round" />
            <g transform={`translate(${W * f - len / 2} ${y}) rotate(${-6 * k})`}>
              <Comet len={len} fill={rgba("#DCE6EC", 0.95)} hi="#FFFFFF" cockpit={false} windows />
            </g>
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- beat 62: Rome to Cairo, and how high ---------- */
export const Route2: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const draw = interpolate(local, [0.15, 2.10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });

  const ax0 = W * (wide ? 0.20 : 0.17), ay0 = H * (wide ? 0.34 : 0.285);
  const ax1 = W * (wide ? 0.82 : 0.85), ay1 = H * (wide ? 0.68 : 0.525);
  const cx = ax0 + (ax1 - ax0) * draw, cy = ay0 + (ay1 - ay0) * draw;
  const tagAt = 0.58;
  const tagX = ax0 + (ax1 - ax0) * tagAt, tagY = ay0 + (ay1 - ay0) * tagAt;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <line x1={ax0} y1={ay0} x2={ax1} y2={ay1} stroke={rgba(theme.hero, 0.24)} strokeWidth={wide ? 4 : 5}
        strokeDasharray="12 14" strokeLinecap="round" />
      <line x1={ax0} y1={ay0} x2={cx} y2={cy} stroke={rgba(theme.hero, 0.92)} strokeWidth={wide ? 5 : 6} strokeLinecap="round" />
      {[{ x: ax0, y: ay0, l: "ROME", a: "start" as const }, { x: ax1, y: ay1, l: "CAIRO", a: "end" as const }].map((p, i) => (
        <g key={i} opacity={i === 0 ? 1 : interpolate(draw, [0.88, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          <circle cx={p.x} cy={p.y} r={11 * U} fill="none" stroke={rgba(theme.cream, 0.7)} strokeWidth={4} />
          <circle cx={p.x} cy={p.y} r={4.5 * U} fill={rgba(theme.cream, 0.9)} />
          <text x={p.x + (i === 0 ? 24 : -24) * U} y={p.y + (i === 0 ? -22 : 46) * U} textAnchor={p.a} fontFamily="CapBold"
            fontSize={capP(W, H, wide ? 38 : 30)} letterSpacing="0.20em" fill={rgba(theme.cream, 0.88)}>{p.l}</text>
        </g>
      ))}
      {/* the altitude the caption names, carried on the line itself */}
      <g opacity={interpolate(draw, [tagAt - 0.12, tagAt], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <line x1={tagX} y1={tagY - 10 * U} x2={tagX} y2={tagY - 92 * U} stroke={rgba(theme.cream, 0.45)} strokeWidth={3} />
        <text x={tagX + 14 * U} y={tagY - 66 * U} fontFamily="NumAnton" fontSize={capP(W, H, wide ? 62 : 52)} fill={rgba(theme.cream, 0.96)}>
          35,000<tspan fontFamily="CapBold" fontSize={capP(W, H, wide ? 26 : 22)} letterSpacing="0.28em" fill={rgba(theme.hero, 0.92)} dx={12} dy={-4}>FEET</tspan>
        </text>
      </g>
      <g transform={`translate(${Math.min(cx - 46 * U, W * 0.90 - (wide ? 200 : 210) * U)} ${cy - 24 * U})`}>
        <Comet len={(wide ? 200 : 210) * U} fill={rgba("#EAF2F7", 0.95)} cockpit={false} />
      </g>
    </svg>
  );
};

/* ---------- beat 63: the path breaks off Naples ---------- */
export const Naples: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const draw = interpolate(local, [0.05, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const brk = interpolate(local, [0.90, 1.15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stub = interpolate(local, [1.15, 1.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0.8, 0.3, 1) });
  const { fps } = useVideoConfig();
  const s = spring({ frame: (local - 1.00) * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });

  const x0 = W * (wide ? 0.10 : 0.08), y0 = H * (wide ? 0.70 : 0.505);
  const x1 = W * (wide ? 0.60 : 0.60), y1 = H * (wide ? 0.30 : 0.225);
  const bx = x0 + (x1 - x0) * 0.72, by = y0 + (y1 - y0) * 0.72;
  const coastY = H * (wide ? 0.76 : 0.535), coastD = H * (wide ? 0.09 : 0.065);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <StormDefs />
      <path d={coastPath(W, H, W * (wide ? 0.04 : 0.06), W * (wide ? 0.96 : 0.94), coastY, coastD)} fill={rgba("#0B1118", 0.85)}
        stroke={rgba(theme.cream, 0.28)} strokeWidth={3} />
      <line x1={x0} y1={y0} x2={x0 + (bx - x0) * Math.min(1, draw / 0.72)} y2={y0 + (by - y0) * Math.min(1, draw / 0.72)}
        stroke={rgba(theme.hero, 0.92)} strokeWidth={wide ? 5 : 6} strokeLinecap="round" />
      <line x1={bx + 24 * U} y1={by - 15 * U} x2={bx + 24 * U + 120 * U * stub} y2={by - 15 * U - 66 * U * stub}
        stroke={rgba(theme.hero, 0.92)} strokeWidth={wide ? 5 : 6} strokeLinecap="round" strokeDasharray="13 11" />
      <circle cx={bx} cy={by} r={8 * U * brk} fill="none" stroke={rgba(theme.cream, 0.85 * brk)} strokeWidth={3} />
      <g opacity={Math.min(1, Math.max(0, s) * 1.2)} transform={`translate(0 ${(1 - Math.max(0, s)) * 18})`}>
        <text x={W * (wide ? 0.74 : 0.76)} y={H * (wide ? 0.42 : 0.335)} textAnchor="middle" fontFamily="NumAnton"
          fontSize={capP(W, H, wide ? 150 : 110)} fill={rgba(theme.cream, 0.97)}>21</text>
        <text x={W * (wide ? 0.74 : 0.76)} y={H * (wide ? 0.48 : 0.395)} textAnchor="middle" fontFamily="CapBold"
          fontSize={capP(W, H, wide ? 32 : 26)} letterSpacing="0.32em" fill={rgba(theme.cream, 0.6)}>PEOPLE</text>
      </g>
    </svg>
  );
};
