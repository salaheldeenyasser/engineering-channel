import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { unit, ax, windowGeom, cornerGeom, gaugeGeom, roundRect , capP} from "./geom";
import { rgba, Label, Num, Sheet, SheetDefs, useCanvas, drawn } from "./kit";
import { Comet } from "./Side";

// P3 DIAGRAM GROUND — flat linework laid on the night ground plane, read from slightly
// above. One plane, orthographic: no second projection anywhere in these beats.

const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps - start;
};

/* ---------- beat 1: the window flattens into a rectangle with its corners taken off ---------- */
export const DiagOutline: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const U = unit(W, H);
  const { theme } = useLook();
  const local = useLocal(start);

  const gw = windowGeom(W, H, 0.62, 0.56);
  const x0 = W * 0.5 - gw.ww / 2, x1 = W * 0.5 + gw.ww / 2;
  const y0 = H * 0.43 - gw.wh / 2, y1 = H * 0.43 + gw.wh / 2, r = gw.r;
  const arc = (Math.PI / 2) * r;           // length of each quarter arc
  const side = (len: number) => len;

  // four corners draw one after another, then the sides close the shape
  const cornerT = (i: number) => interpolate(local, [0.25 + i * 0.42, 0.25 + i * 0.42 + 0.5], [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const sideT = interpolate(local, [2.1, 2.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glass = interpolate(local, [2.9, 3.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const stroke = rgba(theme.cream, 0.95);
  const gold = rgba(theme.hero, 0.95);

  const arcs = [
    `M${x0 + r} ${y0} A${r} ${r} 0 0 0 ${x0} ${y0 + r}`,          // top-left
    `M${x0} ${y1 - r} A${r} ${r} 0 0 0 ${x0 + r} ${y1}`,          // bottom-left
    `M${x1 - r} ${y1} A${r} ${r} 0 0 0 ${x1} ${y1 - r}`,          // bottom-right
    `M${x1} ${y0 + r} A${r} ${r} 0 0 0 ${x1 - r} ${y0}`,          // top-right
  ];

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the glass area, shaded, sitting in the plane */}
      <path d={`M${x0 + r} ${y0} L${x1 - r} ${y0} A${r} ${r} 0 0 1 ${x1} ${y0 + r} L${x1} ${y1 - r} A${r} ${r} 0 0 1 ${x1 - r} ${y1} L${x0 + r} ${y1} A${r} ${r} 0 0 1 ${x0} ${y1 - r} L${x0} ${y0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`}
        fill={rgba("#16222A", 0.92 * glass)} />
      <path d={`M${x0 + r} ${y0} L${x1 - r} ${y0} A${r} ${r} 0 0 1 ${x1} ${y0 + r} L${x1} ${y1 - r} A${r} ${r} 0 0 1 ${x1 - r} ${y1} L${x0 + r} ${y1} A${r} ${r} 0 0 1 ${x0} ${y1 - r} L${x0} ${y0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`}
        fill="none" stroke={rgba(theme.hero, 0.10 * glass)} strokeWidth={14} />

      {/* corners, one after another */}
      {arcs.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={i === 0 ? gold : stroke} strokeWidth={7}
          strokeLinecap="round" {...drawn(arc, cornerT(i))} />
      ))}
      {/* sides */}
      <g stroke={stroke} strokeWidth={7} strokeLinecap="round" fill="none">
        <line x1={x0 + r} y1={y0} x2={x1 - r} y2={y0} {...drawn(side(x1 - x0 - 2 * r), sideT)} />
        <line x1={x1} y1={y0 + r} x2={x1} y2={y1 - r} {...drawn(side(y1 - y0 - 2 * r), sideT)} />
        <line x1={x1 - r} y1={y1} x2={x0 + r} y2={y1} {...drawn(side(x1 - x0 - 2 * r), sideT)} />
        <line x1={x0} y1={y1 - r} x2={x0} y2={y0 + r} {...drawn(side(y1 - y0 - 2 * r), sideT)} />
      </g>
      <Label x={x0} y={y1 + 40} size={26} opacity={0.45 * glass}>NOT A CIRCLE</Label>
    </svg>
  );
};

/* ---------- beat 6: twelve months, two marks, three months between them ---------- */
export const DiagCalendar: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const U = unit(W, H);
  const { theme } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();

  /* portrait grows this beat into the shared box: the strip is taller, the month
     initials are bigger, and the two marks carry a longer stem down into it. The band
     stops bleeding off the sides and takes the same margin left and right, so the strip
     no longer runs off the right edge while the badge keeps a left margin. */
  const wide = W > H;
  const xm = wide ? 0.085 : 0.055;
  const x0 = W * xm;
  const step = (W - 2 * W * xm) / 12;
  const bleed = wide ? W * 0.028 : W * 0.020;
  const bx0 = wide ? -W * 0.028 : x0 - bleed, bx1 = wide ? W * 1.093 : x0 + step * 12 + bleed;
  const yTop = H * (wide ? 0.40 : 0.34), yBot = H * (wide ? 0.545 : 0.585);
  const letterSize = capP(W, H, wide ? 62 : 92);
  const letterBase = yBot - (wide ? 52 : 60);
  const badgeTop = wide ? yTop - 152 * U : H * 0.135;
  const badgeH = (wide ? 74 : 92) * U, badgeW = (wide ? 176 : 200) * U;
  const badgeText = wide ? 38 : 46;
  const m1 = x0 + step * 0.5;                // 10 January
  const m2 = x0 + step * 3.5;                // 8 April
  const land1 = spring({ frame: (local - 0.2) * fps, fps, config: L_pop() });
  const land2 = spring({ frame: (local - 0.7) * fps, fps, config: L_pop() });
  const span = interpolate(local, [0.9, 1.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the calendar band: twelve months across the whole frame */}
      <rect x={bx0} y={yTop} width={bx1 - bx0} height={yBot - yTop} fill={rgba("#131B23", 0.94)} />
      <line x1={bx0} y1={yTop} x2={bx1} y2={yTop} stroke={rgba(theme.cream, 0.28)} strokeWidth={3} />
      <line x1={bx0} y1={yBot} x2={bx1} y2={yBot} stroke={rgba(theme.cream, 0.18)} strokeWidth={3} />
      {Array.from({ length: 13 }, (_, i) => (
        <line key={i} x1={x0 + step * i} y1={yTop} x2={x0 + step * i} y2={yBot}
          stroke={rgba(theme.cream, i % 3 === 0 ? 0.30 : 0.12)} strokeWidth={2} />
      ))}
      {months.map((m, i) => (
        <text key={i} x={x0 + step * (i + 0.5)} y={letterBase} textAnchor="middle"
          fontFamily="CapXBold" fontSize={letterSize} fill={rgba(theme.cream, 0.72)}>{m}</text>
      ))}

      {/* the three months between them, filling the band */}
      <rect x={m1} y={yTop} width={Math.max(0, (m2 - m1) * span)} height={yBot - yTop} fill={rgba(theme.hero, 0.30)} />
      <line x1={m1} y1={yTop} x2={m1 + (m2 - m1) * span} y2={yTop} stroke={rgba(theme.hero, 0.85)} strokeWidth={5} />
      <line x1={m1} y1={yBot} x2={m1 + (m2 - m1) * span} y2={yBot} stroke={rgba(theme.hero, 0.85)} strokeWidth={5} />

      {/* the two marks, landing */}
      {[{ x: m1, label: "10 JAN", k: land1 }, { x: m2, label: "8 APR", k: land2 }].map((m, i) => (
        <g key={i} opacity={Math.min(1, m.k * 2)} transform={`translate(0 ${-26 * (1 - m.k)})`}>
          {/* portrait stops the stem at the strip's top edge: the amber span already carries
              the connection through the band, and a stem that ran to the bottom cut through
              the J and the A on its way there */}
          <line x1={m.x} y1={badgeTop + badgeH + 16 * U} x2={m.x} y2={wide ? yBot - 84 : yTop} stroke={rgba(theme.cream, 0.96)} strokeWidth={9} />
          <rect x={Math.min(Math.max(m.x - badgeW / 2, 14), W - badgeW - 14)} y={badgeTop} width={badgeW} height={badgeH} rx={6} fill={rgba("#0C1319", 0.95)}
            stroke={rgba(theme.cream, 0.55)} strokeWidth={3} />
          <text x={Math.min(Math.max(m.x, badgeW / 2 + 14), W - badgeW / 2 - 14)} y={badgeTop + badgeH * 0.68} textAnchor="middle" fontFamily="CapXBold" fontSize={badgeText}
            fill={rgba(theme.cream, 0.98)}>{m.label}</text>
        </g>
      ))}
    </svg>
  );
};

const L_pop = () => ({ damping: 14, mass: 0.6, stiffness: 170 });

/* ---------- beat 8: the corner alone, redrawn once, slowly ---------- */
export const DiagCorner: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const U = unit(W, H);
  const { theme } = useLook();
  const local = useLocal(start);

  const wide = W > H;
  const cx = ax(W, H, 0.30), cy = H * 0.34, r = H * 0.18;
  const runUp = interpolate(local, [0.1, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const runR = interpolate(local, [0.3, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const p = interpolate(local, [0.55, 1.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.25, 1) });
  const ghost = interpolate(local, [0.85, 1.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = interpolate(local, [1.6, 2.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const wx0 = cx, wx1 = cx + r + 120 * U, wy0 = cy, wy1 = 470;
  const hx = cx + r * 1.28, hy = cy + r * 1.30;   // the rivet hole, just inside the corner
  /* the crack runs from the hole back to the corner it came from, wobbling a little,
     and stops just inside the arc, so it starts and ends on something in frame */
  const crackPath = (() => {
    const x0 = hx - 16, y0 = hy - 12;
    const x1 = cx + r * 0.30, y1 = cy - r * 0.26;
    const px = -(y1 - y0), py = x1 - x0, n = Math.hypot(px, py) || 1;
    const w = 0.055 * r;
    const at = (t: number) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    const [ax1, ay1] = at(0.34 * p), [bx1, by1] = at(0.68 * p), [ex, ey] = at(p);
    return `M${x0} ${y0} L${ax1 + (px / n) * w * p} ${ay1 + (py / n) * w * p} L${bx1 - (px / n) * w * p} ${by1 - (py / n) * w * p} L${ex} ${ey}`;
  })();

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {/* portrait sits the diagram lower and a little left, and a touch smaller, so the
          hole keeps clear sky under it before the caption starts at 0.64H */}
      <g transform={`translate(${W / 2 + (wide ? 0 : -100)} ${H * 0.458 + (wide ? 0 : -H * 0.0335)}) scale(${(wide ? 1.3 : 1.15) * U}) translate(${-W / 2} ${-H * 0.458})`}>
      {/* the rest of the window, faint, so the corner is a corner and not a hook */}
      <g opacity={0.35 * ghost} stroke={rgba(theme.cream, 0.5)} strokeWidth={4} fill="none">
        <line x1={cx} y1={wy1} x2={wx1 - 120} y2={wy1} />
        <line x1={wx1 - 120} y1={wy1} x2={wx1 - 120} y2={wy1 + 150} strokeDasharray="8 12" />
        <line x1={wx1} y1={cy - 120} x2={wx1} y2={wy1 + 120} />
        <line x1={wx1 - 60} y1={cy} x2={wx1} y2={cy} strokeDasharray="8 12" />
      </g>

      {/* the two straight runs into the corner */}
      <line x1={cx} y1={wy1} x2={cx} y2={cy - r} stroke={rgba(theme.cream, 0.85)} strokeWidth={6} strokeLinecap="round"
        {...drawn(cy - r - wy1, runUp)} />
      <line x1={cx + r} y1={cy} x2={wx1} y2={cy} stroke={rgba(theme.cream, 0.85)} strokeWidth={6} strokeLinecap="round"
        {...drawn(wx1 - cx - r, runR)} />

      {/* the corner itself */}
      <path d={`M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none"
        stroke={rgba(theme.hero, 0.98)} strokeWidth={9} strokeLinecap="round" {...drawn((Math.PI / 2) * r, p)} />

      <circle cx={cx + r} cy={cy} r={6} fill={rgba(theme.cream, 0.8 * glow)} />
      <circle cx={cx} cy={cy - r} r={6} fill={rgba(theme.cream, 0.8 * glow)} />

      {/* the same hole and the same crack from the macro beat, so the cause carries over.
          Both are placed off the corner radius, so the crack starts inside the frame in
          either cut instead of leaving the bottom of the picture. */}
      <g opacity={ghost}>
        <circle cx={hx} cy={hy} r={17} fill="#05070A" stroke={rgba(theme.cream, 0.75)} strokeWidth={3} />
        <path d={crackPath} fill="none" stroke={rgba(theme.cream, 0.92)} strokeWidth={4} strokeLinecap="round" />
      </g>
      </g>
    </svg>
  );
};

/* ---------- beat 9: a gauge and a cycle counter, flat on the ground plane ---------- */
export const DiagGauge: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const U = unit(W, H);
  const { theme } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();

  const rise = interpolate(local, [0.9, 2.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.05, 0.2, 1) });
  const tick = interpolate(local, [2.45, 2.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = spring({ frame: (local - 2.55) * fps, fps, config: L_pop() });

  const { cx: gx, cy: gy, r: gr } = gaugeGeom(W, H);
  const a0 = -220, a1 = 40;                 // sweep of the dial, degrees
  const ang = interpolate(rise, [0, 1], [a0, a0 + 96]);

  return (
    <>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* dial face */}
      <circle cx={gx} cy={gy} r={gr} fill={rgba("#0D141A", 0.94)} stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.5)} strokeWidth={3} />
      <circle cx={gx} cy={gy} r={gr - 16} fill="none" stroke={rgba(theme.cream, 0.10)} strokeWidth={2} />
      {/* scale ticks */}
      {Array.from({ length: 25 }, (_, i) => {
        const a = (a0 + ((a1 - a0) * i) / 24) * (Math.PI / 180);
        const big = i % 6 === 0;
        return <line key={i}
          x1={gx + Math.cos(a) * (gr - 26)} y1={gy + Math.sin(a) * (gr - 26)}
          x2={gx + Math.cos(a) * (gr - (big ? 62 : 42))} y2={gy + Math.sin(a) * (gr - (big ? 62 : 42))}
          stroke={rgba(theme.cream, big ? 0.7 : 0.35)} strokeWidth={big ? 4 : 2} />;
      })}
      {/* the rule line the needle rises to */}
      <line x1={gx + Math.cos((a0 + 96) * Math.PI / 180) * (gr - 80)} y1={gy + Math.sin((a0 + 96) * Math.PI / 180) * (gr - 80)}
        x2={gx + Math.cos((a0 + 96) * Math.PI / 180) * (gr - 14)} y2={gy + Math.sin((a0 + 96) * Math.PI / 180) * (gr - 14)}
        stroke={rgba(theme.hero, 0.95)} strokeWidth={7} />
      {/* needle */}
      <g transform={`rotate(${ang} ${gx} ${gy})`}>
        <line x1={gx - 26} y1={gy} x2={gx + gr - 46} y2={gy} stroke={rgba(theme.cream, 0.96)} strokeWidth={6} strokeLinecap="round" />
      </g>
      <circle cx={gx} cy={gy} r={16} fill={rgba(theme.cream, 0.9)} />
      <circle cx={gx} cy={gy} r={7} fill={rgba(theme.base, 1)} />


      {/* the mechanical counter window: 0001 */}
      <g transform={`translate(${gx} ${gy + 150})`}>
        <rect x={-92} y={-34} width={184} height={68} rx={6} fill={rgba("#070B0E", 0.95)}
          stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.5)} strokeWidth={2} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={-80 + i * 41} y={-26} width={36} height={52} rx={3} fill={rgba("#141C22", 1)} />
            <text x={-62 + i * 41} y={16} textAnchor="middle" fontFamily="NumAnton" fontSize={40}
              fill={rgba(i === 3 ? theme.hero : theme.cream, i === 3 ? 0.95 : 0.75)}>
              {i === 3 ? Math.round(tick) : 0}
            </text>
          </g>
        ))}
      </g>
    </svg>
    <Label x={gx - 215 * U} y={gy - gr - 56 * U} size={30 * U} opacity={0.85}>WORKING PRESSURE</Label>
    </>
  );
};

/* ---------- beats 10 and 11: the altitude strip ---------- */
export const DiagStrip: React.FC<{ start: number; thin?: boolean; stageNum?: boolean }> = ({ start, thin = false, stageNum = true }) => {
  const { W, H } = useCanvas();
  const U = unit(W, H);
  const { theme } = useLook();
  const local = useLocal(start);

  const sx = W > H ? ax(W, H, 0.122) : W * 0.26, top = H * 0.14, bot = H * 0.615;
  /* the aeroplane must be at 35,000 before the caption says it cruises there: the words
     "thirty-five thousand" land 0.33-0.55 s into the beat, so the climb finishes at 0.36 s
     and holds instead of arriving with them */
  const climb = interpolate(local, [0.02, 0.36], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.25, 1),
  });
  const yFor = (ft: number) => interpolate(ft, [0, 40000], [bot, top]);
  const acY = interpolate(climb, [0, 1], [yFor(0), yFor(35000)]);
  const clock = interpolate(local, [1.2, thin ? 4.2 : 2.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const secs = Math.round(clock * 30);

  const particles = Array.from({ length: 90 }, (_, i) => {
    const k = (i * 37) % 100;
    const alt = Math.pow(k / 100, 1.55) * 40000;         // denser low, sparse high
    const x = 210 + ((i * 61) % 100) / 100 * 780;
    const y = yFor(alt) + ((i * 17) % 30) - 15;
    const o = (1 - alt / 40000) * 0.55;
    return { x, y, r: 1.5 + (k % 4) * 0.7, o, alt };
  });

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {/* the strip */}
      <rect x={sx - 3} y={top} width={6} height={bot - top} fill={rgba(theme.cream, 0.35)} />
      {[0, 10000, 20000, 30000, 40000].map((ft) => (
        <g key={ft}>
          <line x1={sx - 26} y1={yFor(ft)} x2={sx + 26} y2={yFor(ft)} stroke={rgba(theme.cream, 0.5)} strokeWidth={2} />
          <text x={sx - 40} y={yFor(ft) + 11} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, 34)}
            fill={rgba(theme.cream, ft === 0 ? 0.82 : 0.92)}>{ft === 0 ? "0" : `${ft / 1000}k`}</text>
        </g>
      ))}

      <text x={sx - 40} y={top - (W > H ? 26 : capP(W, H, 34) * 1.25)} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, 30)} letterSpacing="0.22em"
        fill={rgba(theme.hero, 0.95)}>FEET</text>

      {/* air particles: dense low, thin high */}
      {thin ? particles.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={rgba(theme.cream, p.o * (1 - 0.55 * climb))} />
      )) : null}

      {/* the mark at 35,000, drawn before the aircraft so the dashes pass behind the
          fuselage instead of cutting across it */}
      <g opacity={interpolate(climb, [0.1, 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <line x1={sx - 44} y1={yFor(35000)} x2={sx + 640 * U} y2={yFor(35000)} stroke={rgba(theme.hero, 0.9)} strokeWidth={3} strokeDasharray="10 10" />
        {stageNum ? (
          <>
            <text x={sx + 366 * U} y={yFor(35000) - 20 * U} fontFamily="NumAnton" fontSize={capP(W, H, 54 * U)} fill={rgba(theme.cream, 0.95)}>35,000<tspan fontFamily="CapBold" fontSize={capP(W, H, 22)} letterSpacing="0.3em" fill={rgba(theme.hero, 0.9)} dx={14} dy={-2}>FEET</tspan></text>
          </>
        ) : null}
      </g>

      {/* the aircraft riding the strip, in side elevation, nose right. The underside of
          the drawing (the wing root) is 88 of its own units below the origin, so the origin
          sits that far above the 35,000 mark and the underside rests on it: the aeroplane
          reads as that value on the scale instead of floating above it. Drawn after the
          mark, so no dash crosses the skin. */}
      <g transform={`translate(${sx + 120} ${acY - 88 * ((W > H ? 330 : 420) * U) / 1000})`}>
        <Comet len={(W > H ? 330 : 420) * U} fill={rgba("#DCE6EC", 0.95)} windows cockpit={false} hi="#FFFFFF" />
      </g>

      {/* the clock, thirty seconds */}
      {thin ? (
        <g transform={`translate(${W > H ? W / 2 : W * 0.66} ${W > H ? H * 0.70 : H * 0.50}) scale(${W > H ? 0.74 : 1})`}>
          <circle r={180 * U} fill={rgba("#0D141A", 0.92)} stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.5)} strokeWidth={4} />
          <circle r={162 * U} fill="none" stroke={rgba(theme.cream, 0.12)} strokeWidth={2} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
            return <line key={i} x1={Math.cos(a) * 136 * U} y1={Math.sin(a) * 136 * U} x2={Math.cos(a) * 152 * U} y2={Math.sin(a) * 152 * U}
              stroke={rgba(theme.cream, 0.45)} strokeWidth={3} />;
          })}
          <line x1={0} y1={0} x2={Math.cos(clock * Math.PI * 2 - Math.PI / 2) * 124 * U} y2={Math.sin(clock * Math.PI * 2 - Math.PI / 2) * 124 * U}
            stroke={rgba(theme.hero, 0.95)} strokeWidth={9} strokeLinecap="round" />
          <circle r={13 * U} fill={rgba(theme.cream, 0.9)} />
          {stageNum ? <text y={150 * U} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, 54 * U)} fill={rgba(theme.cream, 0.92)}>{secs} s</text> : null}
        </g>
      ) : null}
    </svg>
  );
};

/* ---------- beat 13: the section against a mountain profile (P2 wide) ---------- */
/* ---------- beat 13: the cabin held at mountain height, said on the altitude strip ----------
   Same instrument grammar as the jet's strip: one vertical scale, plain ticks, one
   gold dashed mark carrying the figure. The figure is the script's: the cabin is held
   at the pressure you feel at eight thousand feet. The argument is the distance
   between sea level and that mark, so the bracket between them is the gold object. */
export const DiagMountain: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const U = unit(W, H);
  const { theme } = useLook();
  const local = useLocal(start);

  const sx = ax(W, H, 0.142), top = H * 0.115, bot = H * 0.60;
  const yFor = (ft: number) => interpolate(ft, [0, 10000], [bot, top]);
  const mark = interpolate(local, [0.25, 1.15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const bracket = interpolate(local, [0.9, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const yTop = yFor(8000), ySea = yFor(0);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {/* the scale */}
      <rect x={sx - 3} y={top} width={6} height={bot - top} fill={rgba(theme.cream, 0.35)} />
      {[0, 2000, 4000, 6000, 8000, 10000].map((ft) => (
        <g key={ft}>
          <line x1={sx - 26} y1={yFor(ft)} x2={sx + 26} y2={yFor(ft)} stroke={rgba(theme.cream, 0.5)} strokeWidth={2} />
          <text x={sx - 40} y={yFor(ft) + 10} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, 30)}
            fill={rgba(theme.cream, ft === 0 ? 0.62 : 0.72)}>{ft === 0 ? "0" : `${ft / 1000}k`}</text>
        </g>
      ))}

      {/* the mark the cabin is held at, and the line that carries it across the frame */}
      <g opacity={mark}>
        <line x1={sx - 44} y1={yTop} x2={sx + 640 * U} y2={yTop} stroke={rgba(theme.hero, 0.9)} strokeWidth={3} strokeDasharray="10 10" />
        <text x={sx + 200 * U} y={yTop - 30} fontFamily="NumAnton" fontSize={capP(W, H, 62)} fill={rgba(theme.cream, 0.96)}>8,000<tspan fontFamily="CapBold" fontSize={capP(W, H, 26)} letterSpacing="0.26em" fill={rgba(theme.hero, 0.92)} dx={16} dy={-4}>FEET</tspan></text>
      </g>

      {/* sea level, the other end of the argument */}
      <g opacity={mark}>
        <line x1={sx - 44} y1={ySea} x2={W * 0.50} y2={ySea} stroke={rgba(theme.cream, 0.45)} strokeWidth={3} />
        <text x={sx + 260 * U} y={ySea - 26} fontFamily="CapBold" fontSize={capP(W, H, 30)} letterSpacing="0.24em" fill={rgba(theme.cream, 0.8)}>SEA LEVEL</text>
      </g>

      {/* the distance between them, drawn as the object the eye should land on */}
      <g opacity={bracket}>
        <line x1={sx + 150 * U} y1={yTop} x2={sx + 150 * U} y2={ySea} stroke={rgba(theme.hero, 0.95)} strokeWidth={5} />
        <line x1={sx + 130} y1={yTop} x2={sx + 178} y2={yTop} stroke={rgba(theme.hero, 0.95)} strokeWidth={5} />
        <line x1={sx + 126} y1={ySea} x2={sx + 174} y2={ySea} stroke={rgba(theme.hero, 0.95)} strokeWidth={5} />
      </g>
    </svg>
  );
};

