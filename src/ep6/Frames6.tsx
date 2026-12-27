import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, Sheet, SheetDefs, useCanvas } from "../ep1/kit";
import { capP, unit, roundRect } from "../ep1/geom";

/* ---------- minute 6, the frames that are not the section ----------
   Each one is a pure component of local time and canvas. Sizes come off unit() or capP()
   so the portrait cut is the same drawing at phone size, and the wide cut is authored
   for a 1920 frame rather than scaled up from the portrait drawing.

   Beats 82-95 all happen on one sheet of metal, so they share the Plate below: one
   projection, one sheet size, and the hole drawn from one path. A beat changes the hole's
   shape, the lines' detour or the marks around it, never the staging. */

const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps - start;
};

/* the sheet: one size per format, sat in the portrait box (0.075H to 0.605H) */
const sheetGeom = (W: number, H: number) => {
  const U = unit(W, H);
  const wide = W > H;
  return {
    cx: W / 2,
    cy: H * (wide ? 0.43 : 0.36),
    w: (wide ? 1240 : 950) * U,
    h: (wide ? 470 : 520) * U,
  };
};

/* the stress lines, detoured around the hole. push 0 is a straight line end to end; push 1
   is a line that clears the opening. The detour is the ellipse that just contains the hole,
   so the same code draws the round hole and the tight-cornered rectangle. */
const stressLines = (
  x0: number, x1: number, ys: number[], cx: number, cy: number,
  ax: number, ay: number, push: number, clearance: number
) =>
  ys.map((y) => {
    const N = 48;
    let d = "";
    for (let i = 0; i <= N; i++) {
      const x = x0 + ((x1 - x0) * i) / N;
      const dx = x - cx;
      const dy = y - cy;
      let yy = y;
      if (Math.abs(dx) < ax && Math.abs(dy) < ay) {
        const ell = ay * Math.sqrt(Math.max(0, 1 - (dx / ax) ** 2)) + clearance;
        if (Math.abs(dy) < ell) {
          const t = ell - Math.abs(dy);
          yy = y + (dy >= 0 ? 1 : -1) * t * push;
        }
      }
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${yy.toFixed(1)}`;
    }
    return d;
  });

const Plate: React.FC<{
  hole?: { hw: number; hh: number; hr: number };   // half width, half height, corner radius
  push?: number;
  lines?: number;
  contours?: number;
  contourGrow?: number;
  edge?: number;
  trace?: number;                                   // gold ring drawn around the opening
  body?: number;
}> = ({ hole, push = 0, lines = 9, contours = 0, contourGrow = 1, edge = 0, trace = 0, body = 1 }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const U = unit(W, H);
  const g = sheetGeom(W, H);
  const x0 = g.cx - g.w / 2, x1 = g.cx + g.w / 2;
  const ys = Array.from({ length: lines }, (_, i) =>
    g.cy - g.h / 2 + (g.h * (i + 1)) / (lines + 1)
  );
  const hw = hole ? hole.hw : 0, hh = hole ? hole.hh : 0, hr = hole ? hole.hr : 0;
  const paths = hole ? stressLines(x0 + 16 * U, x1 - 16 * U, ys, g.cx, g.cy, hw * 1.16, hh * 1.16, push, 12 * U) : [];
  const holePath = hole ? roundRect(g.cx - hw, g.cy - hh, hw * 2, hh * 2, Math.min(hr, hw, hh)) : "";
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <Sheet x={g.cx} y={g.cy} w={g.w} h={g.h} />
      {hole
        ? paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={rgba(theme.cream, 0.5)} strokeWidth={3} strokeLinecap="round" />
          ))
        : ys.map((y, i) => (
            <line key={i} x1={x0 + 16 * U} y1={y} x2={x1 - 16 * U} y2={y}
              stroke={rgba(theme.cream, 0.5)} strokeWidth={3} strokeLinecap="round" />
          ))}
      {hole ? (
        <>
          <path d={holePath} fill={rgba("#04060A", 0.96)} />
          <path d={holePath} fill="none" stroke={rgba(theme.cream, 0.92)} strokeWidth={4} />
          {/* the contours of the stress field, the hole's own shape grown outward */}
          {Array.from({ length: contours }, (_, i) => {
            const d = (18 + i * 26) * U * contourGrow;
            return (
              <path key={i} d={roundRect(g.cx - hw - d, g.cy - hh - d, (hw + d) * 2, (hh + d) * 2, hr + d * 0.92)}
                fill="none" stroke={rgba(theme.hero, 0.55 - i * 0.1)} strokeWidth={2.5} opacity={body} />
            );
          })}
          {edge > 0 ? <path d={holePath} fill="none" stroke={rgba(theme.hero, edge)} strokeWidth={7} /> : null}
          {trace > 0 ? (
            <path d={holePath} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={6}
              strokeDasharray="4000" strokeDashoffset={4000 * (1 - trace)} strokeLinecap="round" />
          ) : null}
        </>
      ) : null}
    </svg>
  );
};

/* ---------- beat 81: the sheet, pulled at both ends ---------- */
export const SheetLoad: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const g = sheetGeom(W, H);
  const pull = interpolate(local, [0, 1.4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  /* the load arrows live inside the sheet, pulling outward: drawn outside the edges they
     ran past the frame edge, and a frame edge is not a place to put a tip */
  const arm = (wide ? 190 : 150) * U;
  const arrow = (x: number, dir: number) => (
    <g opacity={0.9}>
      <line x1={x - dir * arm * pull} y1={g.cy} x2={x - dir * 18 * U} y2={g.cy} stroke={rgba(theme.cream, 0.85)} strokeWidth={5} strokeLinecap="round" />
      <path d={`M${x - dir * 18 * U} ${g.cy} l${-dir * 22 * U} ${-13 * U} M${x - dir * 18 * U} ${g.cy} l${-dir * 22 * U} ${13 * U}`}
        fill="none" stroke={rgba(theme.cream, 0.85)} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Plate lines={9} />
      {arrow(g.cx - g.w / 2, -1)}
      {arrow(g.cx + g.w / 2, 1)}
      {[0.5].map((k, i) => (
        <circle key={i} cx={g.cx} cy={g.cy - g.h / 2 - 26 * U} r={3} fill={rgba(theme.cream, 0)} />
      ))}
    </svg>
  );
};

/* ---------- beat 82: a hole punched in the sheet ---------- */
export const SheetPunch: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const R0 = (wide ? 110 : 100) * U;
  const { fps } = useVideoConfig();
  const open = spring({ frame: (local - 0.12) * fps, fps, config: { damping: 14, mass: 0.6, stiffness: 150 } });
  const k = Math.max(0, Math.min(1.08, open));
  const flash = interpolate(local, [0.1, 0.35, 0.9], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Plate hole={{ hw: R0 * k, hh: R0 * k, hr: R0 * k }} push={0.18 * k} lines={9} edge={flash} />
    </svg>
  );
};

/* ---------- beat 83: the lines have to go around it ---------- */
export const SheetDetour: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const R0 = (wide ? 110 : 100) * U;
  const p = interpolate(local, [0.1, 1.5], [0.18, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Plate hole={{ hw: R0, hh: R0, hr: R0 }} push={p} lines={9} edge={0.5} />
    </svg>
  );
};

/* ---------- beat 84: close on the edge, the lines packed tight ---------- */
export const EdgeCrowd: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const cxE = W * (wide ? 1.02 : 1.05);
  const cyE = H * (wide ? 0.44 : 0.40);
  const R = W * (wide ? 0.40 : 0.50);
  const pack = interpolate(local, [0.15, 1.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const N = 15;
  const lines = Array.from({ length: N }, (_, i) => {
    const y = H * (0.10 + (i / (N - 1)) * 0.56);
    const yEnd = cyE + (y - cyE) * (0.92 - 0.55 * pack);
    const dx = Math.max(0, R * R - (yEnd - cyE) ** 2);
    const xEnd = cxE - Math.sqrt(dx) + 2 * U;
    const xStart = W * (wide ? 0.04 : 0.05);
    return { d: `M${xStart} ${y} C ${xStart + (xEnd - xStart) * 0.55} ${y}, ${xEnd - 70 * U} ${yEnd}, ${xEnd} ${yEnd}` };
  });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="edgeSkin" cx="18%" cy="40%" r="90%">
          <stop offset="0%" stopColor="#38434C" />
          <stop offset="52%" stopColor="#1B232A" />
          <stop offset="100%" stopColor="#080C10" />
        </radialGradient>
      </defs>
      <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#edgeSkin)" />
      {Array.from({ length: 14 }, (_, i) => (
        <line key={i} x1={-20} y1={-20 + i * 46 * U} x2={W + 20} y2={-20 + i * 46 * U} stroke="rgba(255,255,255,0.02)" strokeWidth={2} />
      ))}
      {/* the opening: the edge is the hole's own rim, lit from the metal side */}
      <circle cx={cxE} cy={cyE} r={R} fill="#04070A" />
      <circle cx={cxE} cy={cyE} r={R} fill="none" stroke={rgba("#DDE8EF", 0.85)} strokeWidth={5} />
      <circle cx={cxE} cy={cyE} r={R + 14 * U} fill="none" stroke={rgba(theme.hero, 0.30 + 0.5 * pack)} strokeWidth={3} />
      {lines.map((l, i) => (
        <path key={i} d={l.d} fill="none" stroke={rgba(theme.cream, 0.42 + 0.22 * pack)} strokeWidth={3} strokeLinecap="round" />
      ))}
      {/* the band where they arrive, lit: the concentration is at the edge itself */}
      {(() => {
        const b = (0.13 * H) / R;
        const pts = Array.from({ length: 13 }, (_, i) => {
          const th = Math.PI - b + (2 * b * i) / 12;
          return `${(cxE + Math.cos(th) * (R + 1 * U)).toFixed(1)} ${(cyE + Math.sin(th) * (R + 1 * U)).toFixed(1)}`;
        }).join(" ");
        return (
          <>
            <polyline points={pts} fill="none" stroke={rgba(theme.hero, 0.30 + 0.40 * pack)} strokeWidth={18 * U} strokeLinecap="round" />
            <polyline points={pts} fill="none" stroke={rgba("#FFE9B8", 0.35 + 0.45 * pack)} strokeWidth={5 * U} strokeLinecap="round" />
          </>
        );
      })()}
    </svg>
  );
};

/* ---------- beat 85: at a round hole, redrawn ---------- */
export const RoundHole: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const R0 = (wide ? 110 : 100) * U;
  const trace = interpolate(local, [0.15, 1.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Plate hole={{ hw: R0, hh: R0, hr: R0 }} push={1} lines={9} trace={trace} edge={0.35 * trace} />
    </svg>
  );
};

/* ---------- beat 86: three times the stress in the open sheet ---------- */
export const StressThree: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const R0 = (wide ? 110 : 100) * U;
  /* the sheet keeps the left of the frame and the bar takes the right: the bar is the
     measurement, so it stands beside the sheet rather than on top of it */
  const cx = W * (wide ? 0.32 : 0.35), cy = H * (wide ? 0.42 : 0.37);
  const w = (wide ? 840 : 640) * U, h = (wide ? 450 : 440) * U;
  const hx = cx - w * 0.05;
  const barX = W * (wide ? 0.78 : 0.80);
  const baseY = H * (wide ? 0.60 : 0.52);
  const oneH = (wide ? 92 : 76) * U;
  const barW = (wide ? 56 : 46) * U;
  const fill = interpolate(local, [0.4, 2.6], [1, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <Sheet x={cx} y={cy} w={w} h={h} />
      {stressLines(cx - w / 2 + 16 * U, cx + w / 2 - 16 * U,
        Array.from({ length: 9 }, (_, i) => cy - h / 2 + (h * (i + 1)) / 10),
        hx, cy, R0 * 1.16, R0 * 1.16, 1, 12 * U).map((d, i) => (
        <path key={i} d={d} fill="none" stroke={rgba(theme.cream, 0.45)} strokeWidth={3} />
      ))}
      <circle cx={hx} cy={cy} r={R0} fill={rgba("#04060A", 0.96)} stroke={rgba(theme.cream, 0.9)} strokeWidth={4} />
      <circle cx={hx} cy={cy} r={R0} fill="none" stroke={rgba(theme.hero, 0.85)} strokeWidth={7} />
      {/* the bar: the open sheet is one unit, the edge is this many */}
      <line x1={barX - barW * 1.1} y1={baseY} x2={barX + barW * 0.8} y2={baseY} stroke={rgba(theme.cream, 0.55)} strokeWidth={3} />
      <rect x={barX - barW / 2} y={baseY - oneH} width={barW} height={oneH} fill="none" stroke={rgba(theme.cream, 0.45)} strokeWidth={2} strokeDasharray="7 7" />
      <rect x={barX - barW / 2} y={baseY - oneH * fill} width={barW} height={oneH * fill} fill={rgba(theme.hero, 0.78)} />
      <rect x={barX - barW / 2} y={baseY - oneH * fill} width={barW} height={oneH * fill} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={3} />
      <line x1={barX - barW * 1.1} y1={baseY - oneH} x2={barX + barW * 0.8} y2={baseY - oneH}
        stroke={rgba(theme.cream, 0.8)} strokeWidth={3} strokeDasharray="10 8" />
      <text x={barX - barW * 1.25} y={baseY - oneH - 12 * U} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, wide ? 30 : 24)}
        letterSpacing="0.16em" fill={rgba(theme.cream, 0.8)}>OPEN SHEET</text>
      <text x={barX} y={baseY - oneH * fill - 24 * U} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 100 : 70)}
        fill={rgba(theme.hero, 1)} stroke="rgba(6,10,14,0.8)" strokeWidth={6} paintOrder="stroke" strokeLinejoin="round">
        {fill.toFixed(1)}x
      </text>
      <text x={barX} y={baseY + 36 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 28 : 22)}
        letterSpacing="0.18em" fill={rgba(theme.cream, 0.75)}>AT THE EDGE</text>
    </svg>
  );
};

/* ---------- beat 87: three, alone on the ground plane ---------- */
export const ThreeCard: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const { fps } = useVideoConfig();
  const settle = spring({ frame: local * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 140 } });
  const rule = interpolate(local, [0.25, 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const cy = H * (wide ? 0.34 : 0.32);
  const size = capP(W, H, wide ? 300 : 250);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <text x={W / 2} y={cy + size * 0.36} textAnchor="middle" fontFamily="NumAnton" fontSize={size}
        fill={rgba(theme.hero, 0.98)} opacity={Math.min(1, settle * 1.2)}
        transform={`translate(${W / 2} ${cy}) scale(${1 + 0.10 * (1 - settle)}) translate(${-W / 2} ${-cy})`}>
        3
      </text>
      <line x1={W / 2 - (wide ? 210 : 150) * U * rule} y1={cy + size * 0.46} x2={W / 2 + (wide ? 210 : 150) * U * rule} y2={cy + size * 0.46}
        stroke={rgba(theme.cream, 0.55)} strokeWidth={3} />
    </svg>
  );
};

/* ---------- beat 88: the ring of stress, even all the way round ---------- */
export const EvenRing: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const R0 = (wide ? 110 : 100) * U;
  const grow = interpolate(local, [0.15, 1.5], [0.35, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const breathe = 1 + 0.035 * Math.sin(local * 2.1);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Plate hole={{ hw: R0, hh: R0, hr: R0 }} push={1} lines={9} contours={4} contourGrow={grow * breathe} edge={0.45} />
    </svg>
  );
};

/* ---------- beat 89: the hole becomes a rectangle with a tight corner ---------- */
export const MorphRect: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const R0 = (wide ? 110 : 100) * U;
  const k = interpolate(local, [0.2, 2.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const hw = R0 * (1 + 0.42 * k), hh = R0 * (1 - 0.16 * k), hr = R0 * (1 - 0.82 * k);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Plate hole={{ hw, hh, hr }} push={1} lines={9} contours={3} contourGrow={0.6 + 0.4 * k} edge={0.5} />
    </svg>
  );
};

/* ---------- beat 90: the lines jam into the corner ---------- */
export const CornerJam: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const px = W * (wide ? 0.38 : 0.36), py = H * (wide ? 0.28 : 0.26);
  const r = (wide ? 250 : 215) * U;
  const pile = interpolate(local, [0.15, 2.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const C = { x: px + r, y: py + r };
  const onArc = (deg: number) => {
    const th = (deg * Math.PI) / 180;
    return { x: C.x + Math.cos(th) * r, y: C.y + Math.sin(th) * r };
  };
  /* the field: lines come in off both edges of the frame and end on the corner, packed
     into the middle of the arc. The crowding is the drawing, not a label. */
  const N = 11;
  const lines = Array.from({ length: N }, (_, i) => {
    const k = i / (N - 1);
    const fromLeft = i % 2 === 0;
    const src = fromLeft
      ? { x: W * 0.02, y: py + r + (H * 0.86 - (py + r)) * k }
      : { x: px + r + (W * 0.94 - (px + r)) * k, y: H * 0.99 };
    const tgt = onArc(198 + 44 * k);
    const c1 = fromLeft ? { x: src.x + (tgt.x - src.x) * 0.55, y: src.y } : { x: src.x, y: src.y - (src.y - tgt.y) * 0.55 };
    const c2 = fromLeft ? { x: tgt.x - 90 * U, y: tgt.y } : { x: tgt.x, y: tgt.y + 90 * U };
    return `M${src.x.toFixed(1)} ${src.y.toFixed(1)} C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${tgt.x.toFixed(1)} ${tgt.y.toFixed(1)}`;
  });
  const win = `M${px} ${H * 1.2} L${px} ${py + r} A${r} ${r} 0 0 1 ${px + r} ${py} L${W * 1.2} ${py} L${W * 1.2} ${H * 1.2} Z`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="jamSkin" cx="26%" cy="74%" r="96%">
          <stop offset="0%" stopColor="#4E5A65" />
          <stop offset="52%" stopColor="#232C34" />
          <stop offset="100%" stopColor="#080C10" />
        </radialGradient>
      </defs>
      <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#jamSkin)" />
      {Array.from({ length: 15 }, (_, i) => (
        <line key={i} x1={-20} y1={-20 + i * 46 * U} x2={W + 20} y2={-20 + i * 46 * U} stroke="rgba(255,255,255,0.02)" strokeWidth={2} />
      ))}
      {lines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={rgba(theme.cream, 0.30 + 0.34 * pile)} strokeWidth={3} strokeLinecap="round" />
      ))}
      <path d={win} fill="#04070A" />
      <path d={win} fill="none" stroke={rgba("#DCE7EE", 0.9)} strokeWidth={6} />
      {/* the corner itself, gold: this is the point the beat is about */}
      <path d={`M${px} ${py + r} A${r} ${r} 0 0 1 ${px + r} ${py}`} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={10} strokeLinecap="round" />
      {/* the last of the field, stacked hard against the corner */}
      {Array.from({ length: 8 }, (_, i) => {
        const d = (i + 1) * 11 * U * pile;
        const a0 = onArc(222);
        return (
          <g key={i} opacity={0.85 * pile}>
            <line x1={a0.x - d} y1={a0.y + d * 0.2} x2={a0.x - d - 70 * U} y2={a0.y + d * 0.2 + 70 * U}
              stroke={rgba("#FFE9B8", 0.7)} strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- beat 91: three corners, three piles ---------- */
export const RadiusPiles: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const xs = [W * (wide ? 0.25 : 0.22), W * 0.5, W * (wide ? 0.75 : 0.78)];
  const S = (wide ? 330 : 210) * U;
  const cy = H * (wide ? 0.44 : 0.40);
  const radii = [0.20, 0.13, 0.07];
  const piles = [0.055, 0.105, 0.165];
  const mm = ["R 76 mm", "R 52 mm", "R 30 mm"];
  /* the radii step down one at a time, and each pile answers it */
  const step = (i: number) => interpolate(local, [0.15 + i * 0.5, 0.55 + i * 0.5], [i === 0 ? 0 : radii[i - 1], radii[i]],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const pileAt = (i: number) => interpolate(local, [0.25 + i * 0.5, 0.8 + i * 0.5], [i === 0 ? 0 : piles[i - 1], piles[i]],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {xs.map((x, i) => {
        const r = S * step(i);
        const rectH = S * 0.62;
        return (
          <g key={i}>
            <rect x={x - S / 2} y={cy - rectH / 2} width={S} height={rectH} rx={r}
              fill={rgba("#0C1218", 0.9)} stroke={rgba(theme.cream, 0.9)} strokeWidth={4} />
            {/* the pile, rising off the corner */}
            <rect x={x - S / 2 - 10 * U} y={cy - rectH / 2 - pileAt(i) * H} width={20 * U} height={pileAt(i) * H}
              fill={rgba(theme.hero, 0.8)} />
            <line x1={x - S / 2 - 20 * U} y1={cy - rectH / 2} x2={x - S / 2 - 20 * U} y2={cy - rectH / 2 - piles[2] * H}
              stroke={rgba(theme.cream, 0.25)} strokeWidth={2} strokeDasharray="6 8" />
            <text x={x} y={cy + rectH / 2 + 46 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 36 : 28)}
              letterSpacing="0.08em" fill={rgba(theme.cream, 0.9)}>{mm[i]}</text>
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- beat 92: three fixes arrive around the corner ---------- */
export const FixMarks: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const S = (wide ? 520 : 380) * U;
  const rectH = S * 0.70;
  const cx = W / 2, cy = H * (wide ? 0.44 : 0.40);
  const r0 = 44 * U;
  const grow = interpolate(local, [0.15, 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const thick = interpolate(local, [0.85, 1.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const ring = interpolate(local, [1.55, 2.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const rNow = r0 * (1 + 1.35 * grow);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* 1. the corner opens */}
      <rect x={cx - S / 2} y={cy - rectH / 2} width={S} height={rectH} rx={rNow}
        fill={rgba("#0C1218", 0.9)} stroke={rgba(theme.cream, 0.9)} strokeWidth={4} />
      <path d={`M${cx - S / 2} ${cy - rectH / 2 + rNow} A${rNow} ${rNow} 0 0 1 ${cx - S / 2 + rNow} ${cy - rectH / 2}`}
        fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={6} strokeLinecap="round" opacity={grow} />
      {/* 2. the skin thickens: a second line inside the opening */}
      <rect x={cx - S / 2 + 16 * U * thick} y={cy - rectH / 2 + 16 * U * thick}
        width={S - 32 * U * thick} height={rectH - 32 * U * thick} rx={Math.max(2, rNow - 10 * U * thick)}
        fill="none" stroke={rgba(theme.cream, 0.75)} strokeWidth={5} opacity={thick} />
      {/* 3. the doubler ring closes around the opening */}
      {ring > 0 ? (
        <rect x={cx - S / 2 - 30 * U} y={cy - rectH / 2 - 30 * U} width={S + 60 * U} height={rectH + 60 * U}
          rx={rNow + 30 * U} fill="none" stroke={rgba(theme.hero, 0.9)} strokeWidth={5}
          strokeDasharray="2600" strokeDashoffset={2600 * (1 - ring)} strokeLinecap="round" />
      ) : null}
    </svg>
  );
};

/* ---------- beat 93: the radius opens and the skin thickens ---------- */
export const RadiusSkin: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const cx = W * (wide ? 0.50 : 0.46), cy = H * (wide ? 0.34 : 0.31);
  const r = interpolate(local, [0.15, 1.7], [(wide ? 150 : 130) * U, (wide ? 330 : 285) * U], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const t = interpolate(local, [1.0, 2.7], [14 * U, 46 * U], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const hole = (rr: number, dx: number) =>
    `M${cx + dx} ${H * 1.2} L${cx + dx} ${cy + rr} A${rr} ${rr} 0 0 1 ${cx + rr} ${cy + dx} L${W * 1.2} ${cy + dx} L${W * 1.2} ${-H * 0.2} L${cx + dx} ${-H * 0.2} Z`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="skinMetal" cx="20%" cy="70%" r="95%">
          <stop offset="0%" stopColor="#5E6C77" />
          <stop offset="46%" stopColor="#2B353D" />
          <stop offset="100%" stopColor="#0B1014" />
        </radialGradient>
      </defs>
      <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="url(#skinMetal)" />
      {Array.from({ length: 16 }, (_, i) => (
        <line key={i} x1={-20} y1={-20 + i * 44 * U} x2={W + 20} y2={-20 + i * 44 * U} stroke="rgba(255,255,255,0.02)" strokeWidth={2} />
      ))}
      {/* the metal edge, drawn twice: the opening and the skin's thickness behind it */}
      <path d={hole(r + t, -t)} fill="rgba(200,216,226,0.30)" />
      <path d={hole(r, 0)} fill="#04070A" />
      <path d={hole(r, 0)} fill="none" stroke={rgba("#E4EFF6", 0.92)} strokeWidth={5} />
      <path d={hole(r + t, -t)} fill="none" stroke={rgba("#CFDCE5", 0.55)} strokeWidth={3} />
      {/* the radius, stated on the corner */}
      <path d={`M${cx} ${cy + r} A${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={7} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={cx + r * Math.SQRT1_2} y2={cy + r * Math.SQRT1_2} stroke={rgba(theme.hero, 0.5)} strokeWidth={3} strokeDasharray="10 10" />
      <circle cx={cx} cy={cy} r={9 * U} fill={rgba(theme.hero, 1)} />
      <text x={cx + r * 0.78} y={cy + r * 0.22} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, wide ? 46 : 34)}
        fill={rgba(theme.hero, 0.98)} stroke="rgba(6,10,14,0.85)" strokeWidth={6} paintOrder="stroke" strokeLinejoin="round">R</text>
      <text x={cx - t - 26 * U} y={cy + r * 0.62} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, wide ? 34 : 26)}
        letterSpacing="0.2em" fill={rgba(theme.cream, 0.9)}>SKIN</text>
    </svg>
  );
};

/* ---------- beat 94: a doubler ring around the opening ---------- */
export const Doubler: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const g = sheetGeom(W, H);
  const hw = (wide ? 150 : 120) * U, hh = (wide ? 104 : 86) * U, hr = (wide ? 34 : 28) * U;
  const ring = interpolate(local, [0.15, 1.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const d = 34 * U;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Plate hole={{ hw, hh, hr }} push={1} lines={9} edge={0.4} />
      <path d={roundRect(g.cx - hw - d, g.cy - hh - d, (hw + d) * 2, (hh + d) * 2, hr + d)}
        fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={6}
        strokeDasharray="1800" strokeDashoffset={1800 * (1 - ring)} strokeLinecap="round" />
    </svg>
  );
};

/* ---------- beat 95: the load spreads into the ring ---------- */
export const RingSpread: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const g = sheetGeom(W, H);
  const hw = (wide ? 150 : 120) * U, hh = (wide ? 104 : 86) * U, hr = (wide ? 34 : 28) * U;
  const d = 34 * U;
  const spread = interpolate(local, [0.15, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const fans = Array.from({ length: 9 }, (_, i) => {
    const y = g.cy - g.h * 0.36 + (i / 8) * g.h * 0.72;
    const x0 = g.cx - g.w * 0.42;
    const xRing = g.cx - hw - d - 8 * U;
    const yEnd = g.cy + (y - g.cy) * (0.85 - 0.35 * spread);
    return `M${x0} ${y} C ${x0 + (xRing - x0) * 0.6} ${y}, ${xRing - 60 * U} ${yEnd}, ${xRing} ${yEnd}`;
  });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Plate hole={{ hw, hh, hr }} push={1} lines={0} />
      <path d={roundRect(g.cx - hw - d, g.cy - hh - d, (hw + d) * 2, (hh + d) * 2, hr + d)}
        fill="none" stroke={rgba(theme.hero, 0.9)} strokeWidth={6} />
      {fans.map((dd, i) => (
        <path key={i} d={dd} fill="none" stroke={rgba(theme.cream, 0.55 - i * 0.02)} strokeWidth={3} strokeLinecap="round" />
      ))}
      {/* the ring takes the load and the lines thin out inside it */}
      {Array.from({ length: 5 }, (_, i) => {
        const y = g.cy - hh * 0.6 + (i / 4) * hh * 1.2;
        return <line key={i} x1={g.cx - hw - d + 8 * U} y1={y} x2={g.cx - hw - d + (d + 10 * U) * spread} y2={y}
          stroke={rgba(theme.hero, 0.5)} strokeWidth={2.5} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/* ---------- beat 96: the Comet's windows became oval ---------- */
export const OvalRow: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const N = wide ? 7 : 5;
  const bandW = W * (wide ? 0.86 : 0.90);
  const bandH = (wide ? 300 : 300) * U;
  const cy = H * (wide ? 0.44 : 0.39);
  const winW = (wide ? 96 : 92) * U, winH = (wide ? 116 : 112) * U;
  const pitch = (bandW - (wide ? 180 : 120) * U) / N;
  const x0 = W / 2 - (pitch * (N - 1)) / 2;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the skin the row is cut into: a crop of the fuselage side, not a floating strip */}
      <rect x={W / 2 - bandW / 2} y={cy - bandH / 2} width={bandW} height={bandH} rx={bandH * 0.42}
        fill={rgba("#2A333B", 0.98)} stroke={rgba("#D6E4EC", 0.45)} strokeWidth={3} />
      <rect x={W / 2 - bandW / 2} y={cy - bandH / 2} width={bandW} height={bandH} rx={bandH * 0.42}
        fill="none" stroke={rgba(theme.hero, 0.10)} strokeWidth={10} />
      {Array.from({ length: N }, (_, i) => {
        const k = interpolate(local, [0.2 + i * 0.16, 0.9 + i * 0.16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
        const w = winW * (1 - 0.10 * k), h = winH * (1 + 0.16 * k);
        const rx = Math.min(w, h) * (0.10 + 0.40 * k);
        return (
          <g key={i}>
            <rect x={x0 + i * pitch - w / 2} y={cy - h / 2} width={w} height={h} rx={rx}
              fill={rgba("#0A1016", 0.95)} stroke={rgba(theme.cream, 0.85)} strokeWidth={3} />
            <rect x={x0 + i * pitch - w / 2 + 6 * U} y={cy - h / 2 + 6 * U} width={Math.max(2, w - 12 * U)} height={Math.max(2, h - 12 * U)}
              rx={Math.max(1, rx - 4 * U)} fill={rgba("#8FB3CC", 0.16)} />
          </g>
        );
      })}
      {/* two rivet rows: the only things in the frame with a known size */}
      {[-1, 1].map((s) =>
        Array.from({ length: 26 }, (_, i) => (
          <circle key={`${s}${i}`} cx={W / 2 - bandW / 2 + 30 * U + i * ((bandW - 60 * U) / 25)}
            cy={cy + s * (bandH * 0.36)} r={3 * U} fill={rgba(theme.cream, 0.32)} />
        ))
      )}
    </svg>
  );
};

/* ---------- beat 97: today's rounded rectangle ---------- */
export const RoundedToday: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const k = interpolate(local, [0.2, 2.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const w = (wide ? 340 : 300) * U + ((wide ? 230 : 180) * U) * k;
  const h = (wide ? 420 : 380) * U - ((wide ? 60 : 50) * U) * k;
  const r = Math.min(w, h) * 0.5 - (Math.min(w, h) * 0.5 - Math.min(w, h) * 0.28) * k;
  const cy = H * (wide ? 0.44 : 0.40);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <rect x={W / 2 - w / 2} y={cy - h / 2} width={w} height={h} rx={r}
        fill={rgba("#0A1016", 0.92)} stroke={rgba(theme.cream, 0.95)} strokeWidth={5} />
      <rect x={W / 2 - w / 2 + 9 * U} y={cy - h / 2 + 9 * U} width={Math.max(4, w - 18 * U)} height={Math.max(4, h - 18 * U)}
        rx={Math.max(2, r - 6 * U)} fill={rgba("#8FB3CC", 0.15)} />
      {/* the frame around the glass: the metal edge, one line, so the shape is read as a hole */}
      <rect x={W / 2 - w / 2 - 12 * U} y={cy - h / 2 - 12 * U} width={w + 24 * U} height={h + 24 * U} rx={r + 12 * U}
        fill="none" stroke={rgba(theme.cream, 0.35)} strokeWidth={3} />
    </svg>
  );
};

/* ---------- beat 98: the deeper fix was not the shape at all ---------- */
export const PageRise: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const pw = (wide ? 520 : 500) * U, ph = (wide ? 640 : 720) * U;
  const cy = H * (wide ? 0.42 : 0.36);
  const pageIn = interpolate(local, [0.1, 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const shapeOut = interpolate(local, [0.0, 0.55], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the window shape from the beat before, dissolving into the page */}
      <g opacity={shapeOut * 0.6}>
        <rect x={W / 2 - 240 * U} y={cy - 190 * U} width={480 * U} height={380 * U} rx={110 * U}
          fill="none" stroke={rgba(theme.cream, 0.6)} strokeWidth={4} />
      </g>
      <g opacity={pageIn} transform={`translate(0 ${(1 - pageIn) * 26})`}>
        <rect x={W / 2 - pw / 2} y={cy - ph / 2} width={pw} height={ph} rx={6 * U}
          fill={rgba("#121A21", 0.92)} stroke={rgba(theme.cream, 0.75)} strokeWidth={3} />
        <line x1={W / 2 - pw / 2 + 40 * U} y1={cy - ph / 2 + 96 * U} x2={W / 2 + pw / 2 - 40 * U} y2={cy - ph / 2 + 96 * U}
          stroke={rgba(theme.cream, 0.55)} strokeWidth={3} />
        <rect x={W / 2 - pw / 2 + 40 * U} y={cy - ph / 2 + 40 * U} width={pw * 0.42} height={18 * U} rx={4 * U} fill={rgba(theme.cream, 0.35)} />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={W / 2 - pw / 2 + 40 * U} y={cy - ph / 2 + 140 * U + i * 46 * U}
            width={(i % 3 === 2 ? 0.52 : 0.78) * pw} height={10 * U} rx={5 * U} fill={rgba(theme.cream, 0.20)} />
        ))}
        <rect x={W / 2 + pw * 0.10} y={cy + ph / 2 - 150 * U} width={110 * U} height={70 * U} rx={4 * U}
          fill="none" stroke={rgba(theme.hero, 0.55)} strokeWidth={3} transform={`rotate(-8 ${W / 2 + pw * 0.10 + 55 * U} ${cy + ph / 2 - 115 * U})`} />
      </g>
    </svg>
  );
};

/* ---------- beat 99: the rule that came after ---------- */
export const RuleLine: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const pw = (wide ? 520 : 500) * U, ph = (wide ? 640 : 720) * U;
  const cy = H * (wide ? 0.42 : 0.36);
  const draw = interpolate(local, [0.1, 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const y = cy - ph / 2 + 300 * U;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <rect x={W / 2 - pw / 2} y={cy - ph / 2} width={pw} height={ph} rx={6 * U}
        fill={rgba("#101720", 0.9)} stroke={rgba(theme.cream, 0.55)} strokeWidth={3} />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={W / 2 - pw / 2 + 40 * U} y={cy - ph / 2 + 130 * U + i * 62 * U}
          width={(i === 3 ? 0.9 : 0.72) * pw} height={9 * U} rx={4 * U} fill={rgba(theme.cream, 0.14)} />
      ))}
      {/* the rule, drawn across the page */}
      <line x1={W / 2 - pw / 2 + 40 * U} y1={y} x2={W / 2 - pw / 2 + 40 * U + (pw - 80 * U) * draw} y2={y}
        stroke={rgba(theme.hero, 0.98)} strokeWidth={9} strokeLinecap="round" />
      <circle cx={W / 2 - pw / 2 + 40 * U + (pw - 80 * U) * draw} cy={y} r={7 * U} fill={rgba(theme.hero, 1)} opacity={draw} />
    </svg>
  );
};

/* ---------- beat 100: a cabin that has never been used for anything else ---------- */
export const TwoCabins: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const pw = (wide ? 560 : 520) * U, ph = (wide ? 660 : 740) * U;
  const pageCy = H * (wide ? 0.42 : 0.36);
  const r = (wide ? 130 : 112) * U;
  const cy = H * (wide ? 0.44 : 0.38);
  const xs = [W * (wide ? 0.34 : 0.29), W * (wide ? 0.66 : 0.71)];
  const inL = interpolate(local, [0.1, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cross = interpolate(local, [0.6, 1.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const inR = interpolate(local, [0.9, 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tick = interpolate(local, [1.6, 2.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const cabin = (x: number, stamp: boolean, op: number) => (
    <g opacity={op}>
      <circle cx={x} cy={cy} r={r} fill={rgba("#141C24", 0.95)} stroke={rgba(theme.cream, 0.85)} strokeWidth={4} />
      <circle cx={x} cy={cy} r={r * 0.78} fill="none" stroke={rgba(theme.cream, 0.22)} strokeWidth={2} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={x + Math.cos(a) * r * 0.9} cy={cy + Math.sin(a) * r * 0.9} r={3 * U} fill={rgba(theme.cream, 0.4)} />;
      })}
      <rect x={x - r * 0.22} y={cy - r * 0.10} width={r * 0.44} height={r * 0.34} rx={r * 0.10}
        fill={rgba("#0A1016", 0.95)} stroke={rgba(theme.cream, 0.9)} strokeWidth={3} />
      {stamp ? (
        <g transform={`rotate(-10 ${x} ${cy})`}>
          <rect x={x - r * 0.52} y={cy + r * 1.02} width={r * 1.04} height={r * 0.44} rx={5 * U}
            fill="none" stroke={rgba(theme.hero, 0.9)} strokeWidth={4} />
          <text x={x} y={cy + r * 1.34} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 38 : 30)}
            letterSpacing="0.10em" fill={rgba(theme.hero, 0.95)}>2.0x</text>
        </g>
      ) : null}
    </g>
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the rule page behind them, dimmed: the cabins are the subject */}
      <rect x={W / 2 - pw / 2} y={pageCy - ph / 2} width={pw} height={ph} rx={6 * U}
        fill={rgba("#0E141B", 0.75)} stroke={rgba(theme.cream, 0.20)} strokeWidth={3} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={W / 2 - pw / 2 + 36 * U} y={pageCy - ph / 2 + 60 * U + i * 54 * U}
          width={(i % 3 === 1 ? 0.6 : 0.84) * pw} height={8 * U} rx={4 * U} fill={rgba(theme.cream, 0.07)} />
      ))}
      {cabin(xs[0], true, inL)}
      {cabin(xs[1], false, inR)}
      {/* the stamped article is crossed out */}
      <g opacity={cross}>
        <line x1={xs[0] - r * 0.82} y1={cy - r * 0.82} x2={xs[0] - r * 0.82 + r * 1.64 * cross} y2={cy - r * 0.82 + r * 1.64 * cross}
          stroke={rgba("#E26A4A", 0.95)} strokeWidth={6} strokeLinecap="round" />
        <line x1={xs[0] + r * 0.82} y1={cy - r * 0.82} x2={xs[0] + r * 0.82 - r * 1.64 * cross} y2={cy - r * 0.82 + r * 1.64 * cross}
          stroke={rgba("#E26A4A", 0.95)} strokeWidth={6} strokeLinecap="round" />
      </g>
      {/* the clean article is ticked */}
      <g opacity={tick}>
        <path d={`M${xs[1] - r * 0.55} ${cy + r * 0.05} L${xs[1] - r * 0.12} ${cy + r * 0.55} L${xs[1] + r * 0.70} ${cy - r * 0.65}`}
          fill="none" stroke={rgba(theme.hero, 1)} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray="420" strokeDashoffset={420 * (1 - tick)} />
      </g>
    </svg>
  );
};
