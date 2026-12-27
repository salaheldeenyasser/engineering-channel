import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing, AbsoluteFill } from "remotion";
import { useLook } from "../theme";
import { rgba, useCanvas, Label, SheetDefs, Num } from "../ep1/kit";
import { capP, unit, roundRect, RATIO } from "../ep1/geom";
import { Comet } from "../ep1/Side";
import { Section } from "../ep1/Section";

/* ---------- minute 5 frames ----------
   One pure component per beat, each a function of its own local time and the canvas.
   Sizes come from unit(W,H) and capP(W,H,px); horizontal anchors from ax() where the
   column is centred. Every component carries a `wide` branch with its own sizes and
   balance, so the 16:9 cut is composed rather than scaled up from the portrait one. */

const useLocal = (start: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps - start;
};

const ease = (t: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.25, 1) });

const C = {
  ink: "#080B0E",
  paper: "#D9D3C6",
  metal: "#131A20",
};

/* ---------- beat 64: the certificate, pulled ----------
   A certificate plate on the night ground with a stamp landing on it, and the fleet it
   certified sitting on a ground line below, never lifting. The stamp is the event; the
   aircraft are the consequence, so they hold still. */
export const CertCard: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();
  const wide = W > H;
  const U = unit(W, H);

  const pw = (wide ? 620 : 760) * U, ph = (wide ? 350 : 400) * U;
  const cx = wide ? W * 0.34 : W / 2;
  const cy = wide ? H * 0.40 : H * 0.255;
  const floorY = wide ? H * 0.76 : H * 0.47;

  const inS = spring({ frame: local * fps, fps, config: { damping: 18, mass: 0.8, stiffness: 120 } });
  const stamp = spring({ frame: Math.max(0, local - 1.25) * fps, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
  const pulled = ease(local, 2.55, 3.1, 0, 1);       // the certificate is taken away
  const plateO = 1 - 0.72 * pulled;

  const fleet = [-0.30, 0, 0.30].map((k) => cx + k * (wide ? W * 0.30 : W * 0.66));

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the plate */}
      <g opacity={plateO} transform={`translate(${cx} ${cy + 26 * pulled}) scale(${0.97 + 0.03 * inS})`}>
        <rect x={-pw / 2 + 12} y={-ph / 2 + 20} width={pw} height={ph} rx={8} fill="rgba(2,3,5,0.6)" filter="url(#sheetShadow)" />
        <rect x={-pw / 2} y={-ph / 2} width={pw} height={ph} rx={8} fill={rgba(C.paper, 0.90)} stroke={rgba(theme.hero, 0.35)} strokeWidth={2} />
        <rect x={-pw / 2 + 26 * U} y={-ph / 2 + 26 * U} width={pw - 52 * U} height={ph - 52 * U} rx={4} fill="none" stroke={rgba("#1B2026", 0.35)} strokeWidth={2} />
        {/* the ruled lines of a certificate, no legible words: the stamp is the subject */}
        {[0.30, 0.44, 0.58].map((k, i) => (
          <rect key={i} x={-pw * 0.30} y={-ph / 2 + ph * k} width={pw * (i === 1 ? 0.44 : 0.60)} height={5 * U} rx={2.5 * U} fill={rgba("#1B2026", 0.30)} />
        ))}
        <circle cx={pw * 0.27} cy={ph * 0.24} r={46 * U} fill="none" stroke={rgba("#1B2026", 0.35)} strokeWidth={3} />
        <circle cx={pw * 0.27} cy={ph * 0.24} r={34 * U} fill="none" stroke={rgba("#1B2026", 0.25)} strokeWidth={2} />
        {/* the stamp: a gold word box, landing hard */}
        <g transform={`translate(${-pw * 0.06} ${ph * 0.10}) rotate(-9) scale(${0.86 + 0.14 * stamp})`} opacity={local > 1.25 ? 1 : 0}>
          <rect x={-150 * U} y={-34 * U} width={300 * U} height={68 * U} rx={6} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={6} />
          <text x={0} y={14 * U} textAnchor="middle" fontFamily="CapXBold" fontSize={capP(W, H, 54)}
            fill={rgba(theme.hero, 0.98)} letterSpacing="0.16em">WITHDRAWN</text>
        </g>
      </g>

      {/* the fleet, on the ground line, not lifting */}
      <line x1={cx - (wide ? W * 0.26 : W * 0.40)} y1={floorY} x2={cx + (wide ? W * 0.26 : W * 0.40)} y2={floorY}
        stroke={rgba(theme.moon3, 0.30)} strokeWidth={2} />
      {fleet.map((x, i) => (
        <g key={i} transform={`translate(${x - ((wide ? 210 : 180) * U) / 2} ${floorY})`} opacity={0.95}>
          <Comet len={(wide ? 210 : 180) * U} fill={rgba("#0B1015", 1)} rim={rgba(theme.moon3, 0.75)} windows={false} cockpit={false} />
        </g>
      ))}
    </svg>
  );
};

/* ---------- beat 65: a held breath ----------
   Empty night: one moon, a horizon, reeds. Nothing moves but the reeds, because the beat
   is the pause before the test. */
export const NightHold: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const mx = wide ? W * 0.30 : W * 0.34, my = wide ? H * 0.34 : H * 0.24;
  const mr = (wide ? 96 : 122) * U;
  const hz = wide ? H * 0.70 : H * 0.52;
  const reeds = Array.from({ length: 15 }, (_, i) => {
    const k = (i * 37) % 100;
    const x = (wide ? W * 0.06 : W * 0.08) + ((i + 0.5) / 15) * (wide ? W * 0.88 : W * 0.84);
    const tall = (wide ? 130 : 210) * U * (0.5 + k / 160);
    const sway = Math.sin(local * 0.9 + i * 0.8) * (6 + (k % 7));
    return { x, tall, sway };
  });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="moon5">
          <stop offset="0%" stopColor="#FFF6E6" />
          <stop offset="46%" stopColor={theme.moonCore} />
          <stop offset="100%" stopColor={theme.moon1} />
        </radialGradient>
        <radialGradient id="halo5">
          <stop offset="0%" stopColor={rgba(theme.moonCore, 0.30)} />
          <stop offset="60%" stopColor={rgba(theme.moon3, 0.10)} />
          <stop offset="100%" stopColor={rgba(theme.moon3, 0)} />
        </radialGradient>
      </defs>
      <circle cx={mx} cy={my} r={mr * 4.2} fill="url(#halo5)" />
      <circle cx={mx} cy={my} r={mr} fill="url(#moon5)" />
      <line x1={W * 0.04} y1={hz} x2={W * 0.96} y2={hz} stroke={rgba(theme.moon3, 0.26)} strokeWidth={2} />
      <ellipse cx={W / 2} cy={hz + 26 * U} rx={W * 0.42} ry={26 * U} fill={rgba(theme.cool, 0.22)} opacity={0.8} />
      {reeds.map((r, i) => (
        <path key={i} d={`M${r.x} ${hz + 40 * U} Q${r.x + r.sway * 0.4} ${hz - r.tall * 0.6} ${r.x + r.sway} ${hz - r.tall}`}
          stroke={rgba("#05070A", 0.95)} strokeWidth={6} fill="none" strokeLinecap="round" />
      ))}
    </svg>
  );
};

/* ---------- beat 66: a fuselage that never carried anyone ----------
   A clean fuselage rolls into a factory bay and stops. No windows lit, no marks: the
   absence is the claim, so the skin stays unbroken. */
export const CleanFuselage: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const len = (wide ? 940 : 720) * U;
  const cy = wide ? H * 0.50 : H * 0.42;
  const floorY = cy + 62 * U;
  const roll = ease(local, 0.05, 1.7, wide ? -0.22 : -0.12, 0);
  const cx = W / 2 + roll * W;
  const railW = (wide ? W * 0.40 : W * 0.42);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {/* the bay: a lit floor and two posts, no walls */}
      <line x1={W / 2 - railW} y1={floorY} x2={W / 2 + railW} y2={floorY} stroke={rgba(theme.moon3, 0.34)} strokeWidth={2} />
      <line x1={W / 2 - railW} y1={floorY + 16 * U} x2={W / 2 + railW} y2={floorY + 16 * U} stroke={rgba(theme.moon3, 0.18)} strokeWidth={2} />
      {[-1, 1].map((s, i) => (
        <line key={i} x1={W / 2 + s * railW * 0.92} y1={floorY} x2={W / 2 + s * railW * 0.92} y2={cy - 120 * U}
          stroke={rgba(theme.moon3, 0.14)} strokeWidth={3} />
      ))}
      <g transform={`translate(${cx - len / 2} ${cy})`}>
        <Comet len={len} fill={rgba("#0C1218", 1)} rim={rgba(theme.moon3, 0.78)} windows={false} cockpit={false} hi="#B6C6D2" />
      </g>
    </svg>
  );
};

/* ---------- beat 67: the tank ----------
   The tank is drawn around the fuselage and the water comes up over it: the thing being
   tested is not the aircraft, it is the aircraft under water. */
export const Tank: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const len = (wide ? 860 : 620) * U;
  const cy = wide ? H * 0.48 : H * 0.40;
  const tw = len * 1.16, th = (wide ? 330 : 320) * U;
  const tx = W / 2 - tw / 2, ty = cy - th * 0.52;
  const draw = ease(local, 0.05, 1.15);
  const level = ease(local, 1.0, 2.2, 0, 0.80);
  const waterTop = ty + th * (1 - level);
  const per = 2 * (tw + th);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <clipPath id="tankClip5"><rect x={tx} y={ty} width={tw} height={th} rx={10} /></clipPath>
      </defs>
      <g clipPath="url(#tankClip5)">
        <rect x={tx} y={waterTop} width={tw} height={ty + th - waterTop} fill={rgba(theme.cool, 0.42)} />
        <rect x={tx} y={waterTop} width={tw} height={3 * U} fill={rgba(theme.moonCore, 0.55)} />
      </g>
      <g transform={`translate(${W / 2 - len / 2} ${cy})`}>
        <Comet len={len} fill={rgba("#0C1218", 1)} rim={rgba(theme.moon3, 0.72)} windows={false} cockpit={false} hi="#A9BCC9" />
      </g>
      <rect x={tx} y={ty} width={tw} height={th} rx={10} fill="none" stroke={rgba(theme.moon3, 0.75)} strokeWidth={5}
        strokeDasharray={per} strokeDashoffset={per * (1 - draw)} />
      <rect x={tx - 14 * U} y={ty + th} width={tw + 28 * U} height={12 * U} rx={4} fill={rgba(theme.moon3, 0.30)} />
    </svg>
  );
};

/* ---------- beat 68: water in, water out ----------
   The section in the tank, filled and emptied. Water is the whole method: it cannot be
   compressed, so it carries the pressure without storing the energy that would make the
   failure an explosion. */
export const WaterCycle: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const cx = W / 2, cy = H * (wide ? 0.50 : 0.40);
  const scale = wide ? 1.34 : 0.94;
  const p = 0.55 + 0.45 * Math.sin(local * 2.0 - 1.2);
  const R = 300 * (1 + 0.075 * Math.max(0, p)) * scale;
  const lvl = 0.12 + 0.72 * (0.5 + 0.5 * Math.sin(local * 1.9 - 1.4));
  const top = cy + R - 2 * R * lvl;
  return (
    <>
      <Section p={Math.max(0, p)} cx={cx} cy={cy} scale={scale} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="waterClip5"><circle cx={cx} cy={cy} r={R * 0.955} /></clipPath>
        </defs>
        <g clipPath="url(#waterClip5)">
          <rect x={cx - R} y={top} width={2 * R} height={2 * R} fill={rgba(theme.cool, 0.62)} />
          <rect x={cx - R} y={top - 2 * U} width={2 * R} height={4 * U} fill={rgba(theme.moonCore, 0.50)} />
        </g>
      </svg>
    </>
  );
};

/* ---------- beat 69: water, not air ----------
   The tank wall in section: water above it, pressing, and the dry side below with no
   bubbles in it at all. The absence is the whole argument, so the bubbles fade to nothing
   rather than bursting. */
export const NoAir: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const wallY = H * (wide ? 0.52 : 0.40);
  const bandH = (wide ? 92 : 104) * U;
  const push = ease(local, 0.15, 1.5, 0, 1);
  const bub = interpolate(local, [0.5, 2.0], [0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bubbles = [0, 1, 2].map((i) => ({
    x: W / 2 + (i - 1) * (wide ? 240 : 190) * U,
    y: wallY + bandH + (wide ? 130 : 170) * U,
    r: (18 + i * 6) * U,
  }));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="water5" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={rgba(theme.cool, 0.16)} />
          <stop offset="70%" stopColor={rgba(theme.cool, 0.52)} />
          <stop offset="100%" stopColor={rgba(theme.cool, 0.72)} />
        </linearGradient>
        <linearGradient id="wall5" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={rgba("#28323A", 1)} />
          <stop offset="46%" stopColor={rgba("#1B242B", 1)} />
          <stop offset="100%" stopColor={rgba("#080C10", 1)} />
        </linearGradient>
      </defs>
      {/* the water, full width: it is the environment, not an object on a table */}
      <rect x={0} y={0} width={W} height={wallY} fill="url(#water5)" />
      {[0.18, 0.34, 0.52, 0.70].map((k, i) => (
        <line key={i} x1={W * 0.05} y1={H * k * 0.6} x2={W * 0.95} y2={H * k * 0.6}
          stroke={rgba(theme.moonCore, 0.07)} strokeWidth={3} />
      ))}
      {/* the skin, in section */}
      <rect x={0} y={wallY} width={W} height={bandH} fill="url(#wall5)" />
      <rect x={W * 0.06} y={wallY} width={W * 0.88} height={4 * U} fill={rgba(theme.moonCore, 0.55)} />
      <rect x={0} y={wallY + bandH - 4 * U} width={W} height={4 * U} fill={rgba("#04070A", 0.9)} />
      {/* the pressure: five arrows coming down onto the skin */}
      {[0.18, 0.34, 0.50, 0.66, 0.82].map((k, i) => {
        const x = W * k, len = (wide ? 150 : 190) * U * push, y0 = wallY - 34 * U;
        return (
          <g key={i} opacity={0.30 + 0.65 * push}>
            <line x1={x} y1={y0 - len} x2={x} y2={y0} stroke={rgba(theme.moonCore, 0.80)} strokeWidth={5} />
            <path d={`M${x - 13 * U} ${y0 - 18 * U} L${x} ${y0} L${x + 13 * U} ${y0 - 18 * U}`} fill="none"
              stroke={rgba(theme.moonCore, 0.90)} strokeWidth={5} strokeLinecap="round" />
          </g>
        );
      })}
      {/* the dry side: three bubbles that are not there */}
      {bubbles.map((b, i) => (
        <g key={i} opacity={bub}>
          <circle cx={b.x} cy={b.y} r={b.r} fill="none" stroke={rgba(theme.cream, 0.75)} strokeWidth={3} />
          <circle cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.3} r={b.r * 0.22} fill={rgba(theme.cream, 0.5)} />
        </g>
      ))}
    </svg>
  );
};

/* ---------- beat 70: it burst ----------
   The section at full pressure, then one tear at a window corner and the water goes
   through it. The number is the only thing that is allowed to be loud. */
export const Burst: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const cx = W / 2, cy = H * (wide ? 0.50 : 0.40);
  const scale = wide ? 1.34 : 0.94;
  const R = 300 * 1.075 * scale;
  const tear = ease(local, 1.95, 2.25);
  const flash = interpolate(local, [1.95, 2.15, 2.9], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ox = cx - R * 0.70, oy = cy - R * 0.68;
  const crack = `M${ox} ${oy} L${ox - 26 * U} ${oy - 40 * U} L${ox + 4 * U} ${oy - 74 * U} L${ox - 30 * U} ${oy - 118 * U}`;
  return (
    <>
      <Section p={1} cx={cx} cy={cy} scale={scale} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {/* the tear, drawn from the corner outward */}
        <path d={crack} fill="none" stroke={rgba(theme.cream, 0.95)} strokeWidth={6} strokeLinecap="round"
          strokeDasharray={260} strokeDashoffset={260 * (1 - tear)} />
        <path d={crack} fill="none" stroke={rgba(theme.hero, 0.8)} strokeWidth={16} strokeLinecap="round"
          opacity={0.5 * flash} />
        {/* the water going through it */}
        {tear >= 1 ? [0, 1, 2, 3].map((i) => (
          <line key={i} x1={ox - 20 * U} y1={oy - 90 * U}
            x2={ox - (40 + i * 26) * U} y2={oy - (130 + i * 20) * U}
            stroke={rgba(theme.moonCore, 0.55)} strokeWidth={4} strokeLinecap="round" opacity={0.7 - i * 0.12} />
        )) : null}
      </svg>
    </>
  );
};

/* ---------- beat 71: the corner, torn ----------
   A cut-out corner in close detail with a rivet hole at it, and the crack leaving that
   hole. The hole is the origin, so it is the only bright thing in the frame. */
export const TearCorner: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const ww = (wide ? 700 : 620) * U, wh = ww * RATIO.hOverW, r = ww * RATIO.rOverW;
  const x0 = W / 2 - ww / 2, y0 = H * (wide ? 0.50 : 0.36) - wh / 2;
  const crackP = ease(local, 0.25, 1.5);
  const open = ease(local, 1.5, 2.4, 0, 1);
  const hx = x0 + r * 0.55, hy = y0 + r * 0.55;
  const holeR = Math.max(9 * U, ww * RATIO.holeOverW);
  const path = `M${hx} ${hy} L${hx + 30 * U} ${hy - 54 * U} L${hx + 6 * U} ${hy - 96 * U} L${hx + 58 * U} ${hy - 150 * U} L${hx + 34 * U} ${hy - 214 * U}`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the skin around the opening */}
      <rect x={x0 - 70 * U} y={y0 - 70 * U} width={ww + 140 * U} height={wh + 140 * U} rx={6}
        fill={rgba("#101820", 0.96)} stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.30)} strokeWidth={2} />
      {/* the cut-out: three sound corners, one torn */}
      <path d={roundRect(x0, y0, ww, wh, r)} fill="none" stroke={rgba(theme.cream, 0.85)} strokeWidth={5} />
      <path d={`M${x0} ${y0 + r} L${x0} ${y0 + wh - r} A${r} ${r} 0 0 0 ${x0 + r} ${y0 + wh} L${x0 + ww - r} ${y0 + wh} A${r} ${r} 0 0 0 ${x0 + ww} ${y0 + wh - r} L${x0 + ww} ${y0 + r}`}
        fill="none" stroke={rgba(theme.cream, 0.85)} strokeWidth={5} />
      {/* the torn corner edge, opening a little */}
      <path d={`M${x0 + ww} ${y0 + r * 0.9} Q${x0 + ww - r * (0.5 + 0.12 * open)} ${y0 + r * 0.45} ${x0 + ww - r * (0.9 - 0.1 * open)} ${y0 + 2 * U}`}
        fill="none" stroke={rgba(theme.hero, 0.85)} strokeWidth={5} strokeLinecap="round" />
      {/* the rivet hole, bright, and the crack leaving it */}
      <circle cx={hx} cy={hy} r={holeR} fill={rgba(theme.base, 1)} stroke={rgba(theme.hero, 0.95)} strokeWidth={4} />
      <path d={path} fill="none" stroke={rgba(theme.cream, 0.95)} strokeWidth={5} strokeLinecap="round"
        strokeDasharray={420} strokeDashoffset={420 * (1 - crackP)} />
    </svg>
  );
};

/* ---------- beat 72: the same fingerprint ----------
   Two torn corners, one from the tank and one from the wreck, brought together so the
   crack on the second lands exactly on the crack on the first. */
export const Match: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const sw = (wide ? 380 : 380) * U, sh = sw * 0.92;
  const gap = (wide ? 120 : 90) * U;
  const cy = wide ? H * 0.44 : H * 0.36;
  const lx = W / 2 - gap / 2 - sw, rx0 = W / 2 + gap / 2;
  const slide = ease(local, 0.15, 1.25, 1, 0);
  const rx = rx0 + slide * (wide ? 90 : 70) * U;
  const crackA = (x: number, y: number) => `M${x} ${y} L${x + 26 * U} ${y - 40 * U} L${x + 4 * U} ${y - 74 * U} L${x + 46 * U} ${y - 108 * U}`;
  const sheet = (x: number, y: number, o: number, label: string) => (
    <g opacity={o}>
      <rect x={x} y={y} width={sw} height={sh} rx={6} fill={rgba("#101820", 0.96)} stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.32)} strokeWidth={2} />
      <path d={`M${x} ${y + sh * 0.5} L${x + sw} ${y + sh * 0.5}`} stroke={rgba(theme.cream, 0.10)} strokeWidth={2} />
      <circle cx={x + sw * 0.30} cy={y + sh * 0.30} r={9 * U} fill={rgba(theme.base, 1)} stroke={rgba(theme.hero, 0.9)} strokeWidth={3} />
      <path d={crackA(x + sw * 0.30, y + sh * 0.30)} fill="none" stroke={rgba(theme.cream, 0.92)} strokeWidth={5} strokeLinecap="round" />
      <text x={x + sw / 2} y={y + sh + 54 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, 30)}
        letterSpacing="0.3em" fill={rgba(theme.cream, 0.86)}>{label}</text>
    </g>
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {sheet(lx, cy - sh / 2, 1, "TANK")}
      {sheet(rx, cy - sh / 2, 1, "ELBA")}
      {/* the line that says the two cracks are the same crack */}
      <line x1={lx + sw} y1={cy - sh * 0.2} x2={rx} y2={cy - sh * 0.2}
        stroke={rgba(theme.hero, 0.75)} strokeWidth={3} strokeDasharray={8} opacity={slide < 0.05 ? 1 : 0} />
    </svg>
  );
};

/* ---------- beat 73: a fatigue crack ----------
   One crack in a patch of metal grain, growing one grain at a time. Nothing else moves,
   because the argument is the slowness. */
export const GrainCrack: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const pw = (wide ? 760 : 720) * U, ph = (wide ? 420 : 470) * U;
  const x0 = W / 2 - pw / 2, y0 = H * (wide ? 0.44 : 0.33) - ph / 2;
  const grains = Array.from({ length: 84 }, (_, i) => {
    const gx = (i % 12) / 12, gy = Math.floor(i / 12) / 7;
    const jx = ((i * 37) % 100) / 100, jy = ((i * 61) % 100) / 100;
    return {
      cx: x0 + pw * (0.04 + gx * 0.92) + (jx - 0.5) * 18 * U,
      cy: y0 + ph * (0.05 + gy * 0.90) + (jy - 0.5) * 18 * U,
      rx: (16 + jx * 14) * U, ry: (10 + jy * 9) * U, rot: (jx - 0.5) * 70,
    };
  });
  const steps = [0, 0.28, 0.52, 0.72, 0.88, 1.0];
  const prog = ease(local, 0.15, 1.9);
  const seg = steps.filter((s) => s <= prog).length - 1;
  const pts = [
    [0.34, 0.16], [0.46, 0.30], [0.58, 0.36], [0.62, 0.52], [0.74, 0.62], [0.80, 0.80],
  ];
  const d = pts.slice(0, Math.max(2, seg + 2)).map(([px, py], i) =>
    `${i === 0 ? "M" : "L"}${x0 + pw * px} ${y0 + ph * py}`).join(" ");
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <rect x={x0} y={y0} width={pw} height={ph} rx={6} fill={rgba("#101820", 0.96)} stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.28)} strokeWidth={2} />
      {grains.map((g, i) => (
        <ellipse key={i} cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} transform={`rotate(${g.rot} ${g.cx} ${g.cy})`}
          fill="none" stroke={rgba(theme.moon3, 0.38)} strokeWidth={2.5} />
      ))}
      <path d={d} fill="none" stroke={rgba(theme.cream, 0.95)} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/* ---------- beat 74: the roof ----------
   The view rises to the top of the fuselage and stops at the rear direction-finder
   window: the mark lands on one small square in a field of skin. */
export const Roof: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();
  const wide = W > H;
  const U = unit(W, H);
  const len = (wide ? 1040 : 800) * U, wid = len * 0.17;
  const cx = W / 2, cy = H * (wide ? 0.50 : 0.40);
  const land = spring({ frame: Math.max(0, local - 0.9) * fps, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } });
  const spotX = cx + len * 0.20, spotY = cy;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {/* the body seen from above */}
      <path d={`M${cx - len / 2 + wid * 0.6} ${cy - wid / 2} L${cx + len / 2 - wid * 1.4} ${cy - wid / 2} Q${cx + len / 2} ${cy} ${cx + len / 2 - wid * 1.4} ${cy + wid / 2} L${cx - len / 2 + wid * 0.6} ${cy + wid / 2} Q${cx - len / 2} ${cy} ${cx - len / 2 + wid * 0.6} ${cy - wid / 2} Z`}
        fill={rgba("#0C1218", 1)} stroke={rgba(theme.moon3, 0.62)} strokeWidth={3} />
      {/* the fin, seen edge-on from above */}
      <path d={`M${cx - len / 2 + wid * 0.9} ${cy - wid * 0.1} L${cx - len / 2 - wid * 0.5} ${cy} L${cx - len / 2 + wid * 0.9} ${cy + wid * 0.1} Z`}
        fill={rgba("#0C1218", 1)} stroke={rgba(theme.moon3, 0.55)} strokeWidth={2} />
      {/* the centreline and the window row, seen from above as two dotted lines */}
      <line x1={cx - len * 0.44} y1={cy} x2={cx + len * 0.44} y2={cy} stroke={rgba(theme.moon3, 0.22)} strokeWidth={2} strokeDasharray="10 14" />
      {Array.from({ length: 22 }, (_, i) => (
        <g key={i}>
          <circle cx={cx + len * (0.42 - i * 0.028)} cy={cy - wid * 0.30} r={4.5 * U} fill={rgba(theme.cream, 0.30)} />
          <circle cx={cx + len * (0.42 - i * 0.028)} cy={cy + wid * 0.30} r={4.5 * U} fill={rgba(theme.cream, 0.30)} />
        </g>
      ))}
      {/* the mark lands on the rear direction-finder window */}
      <g opacity={land > 0.01 ? 1 : 0}>
        <circle cx={spotX} cy={spotY} r={(44 + 30 * (1 - land)) * U} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={4} />
        <rect x={spotX - 9 * U} y={spotY - 9 * U} width={26 * U} height={26 * U} rx={5 * U} fill={rgba(theme.hero, 0.9)} />
      </g>
    </svg>
  );
};

/* ---------- beat 75: that small window ----------
   The roof in close detail: a riveted panel and one small window in it. It is the only
   opening in the frame, so it is the only thing the eye can land on. */
export const Antenna: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const pw = (wide ? 760 : 720) * U, ph = (wide ? 430 : 470) * U;
  const x0 = W / 2 - pw / 2, y0 = H * (wide ? 0.44 : 0.33) - ph / 2;
  const ww = (wide ? 190 : 220) * U, wh = ww * 0.94;
  const ring = ease(local, 0.1, 0.9);
  const rivets = Array.from({ length: 60 }, (_, i) => ({
    x: x0 + pw * (0.06 + (i % 12) * 0.08), y: y0 + ph * (0.10 + Math.floor(i / 12) * 0.19),
  }));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <rect x={x0} y={y0} width={pw} height={ph} rx={6} fill={rgba("#111922", 0.97)} stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.30)} strokeWidth={2} />
      {rivets.map((r, i) => (
        <circle key={i} cx={r.x} cy={r.y} r={4.6 * U} fill={rgba(theme.moon3, 0.55)} />
      ))}
      {/* the window itself, inset in the panel */}
      <rect x={W / 2 - ww / 2} y={y0 + ph / 2 - wh / 2} width={ww} height={wh} rx={ww * 0.16}
        fill={rgba("#05080B", 1)} stroke={rgba(theme.cream, 0.90)} strokeWidth={4} />
      <path d={`M${W / 2 - ww * 0.30} ${y0 + ph / 2 - wh * 0.22} L${W / 2 + ww * 0.10} ${y0 + ph / 2 - wh * 0.22}`}
        stroke={rgba(theme.moonCore, 0.35)} strokeWidth={5} strokeLinecap="round" />
      <circle cx={W / 2} cy={y0 + ph / 2} r={(ww * 0.95) * (1 + 0.25 * (1 - ring))} fill="none"
        stroke={rgba(theme.hero, 0.85)} strokeWidth={3} opacity={ring} />
    </svg>
  );
};

/* ---------- beat 76: above the cockpit ----------
   The same roof, pulled back until the cockpit opening comes into frame in front of the
   window: the position is the claim, so the frame widens rather than the mark moving. */
export const RoofCockpit: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const len = (wide ? 1100 : 860) * U, wid = len * 0.18;
  const cx = W / 2, cy = H * (wide ? 0.50 : 0.40);
  const pull = ease(local, 0.05, 1.3, 1.10, 1.0);
  const spotX = cx + len * 0.10;
  const cockX = cx + len * 0.26;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${cx} ${cy}) scale(${pull}) translate(${-cx} ${-cy})`}>
        <path d={`M${cx - len / 2 + wid * 0.6} ${cy - wid / 2} L${cx + len / 2 - wid * 1.5} ${cy - wid / 2} Q${cx + len / 2} ${cy} ${cx + len / 2 - wid * 1.5} ${cy + wid / 2} L${cx - len / 2 + wid * 0.6} ${cy + wid / 2} Q${cx - len / 2} ${cy} ${cx - len / 2 + wid * 0.6} ${cy - wid / 2} Z`}
          fill={rgba("#0C1218", 1)} stroke={rgba(theme.moon3, 0.62)} strokeWidth={3} />
        {/* the cockpit opening, forward of the window */}
        <rect x={cockX - wid * 0.30} y={cy - wid * 0.34} width={wid * 0.62} height={wid * 0.68} rx={wid * 0.14}
          fill={rgba("#05080B", 1)} stroke={rgba(theme.moonCore, 0.55)} strokeWidth={3} />
        <line x1={cockX - wid * 0.30} y1={cy} x2={cockX + wid * 0.32} y2={cy} stroke={rgba(theme.moonCore, 0.30)} strokeWidth={2} />
        {/* the antenna window, still marked */}
        <rect x={spotX - 11 * U} y={cy - 11 * U} width={22 * U} height={22 * U} rx={5 * U} fill={rgba(theme.hero, 0.95)} />
        <circle cx={spotX} cy={cy} r={34 * U} fill="none" stroke={rgba(theme.hero, 0.85)} strokeWidth={3} />
      </g>
      <line x1={spotX} y1={cy + 60 * U} x2={spotX} y2={cy + 96 * U} stroke={rgba(theme.cream, 0.55)} strokeWidth={2} strokeDasharray="6 8" />
    </svg>
  );
};

/* ---------- beat 77: two windows, one of them matters ----------
   A passenger window and the antenna window side by side. The passenger window dims and
   the small one stays lit, because the beat is a distinction. */
export const TwoWindows: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const cy = wide ? H * 0.44 : H * 0.36;
  const pw = (wide ? 330 : 330) * U, ph = pw * RATIO.hOverW;
  const aw = (wide ? 170 : 180) * U, ah = aw * 0.94;
  const lx = W / 2 - (wide ? 150 : 120) * U - pw / 2;
  const rx = W / 2 + (wide ? 170 : 140) * U + aw / 2;
  const dim = ease(local, 0.25, 1.1, 1, 0.45);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <g opacity={dim}>
        <rect x={lx - pw / 2} y={cy - ph / 2} width={pw} height={ph} rx={pw * RATIO.rOverW}
          fill={rgba("#05080B", 1)} stroke={rgba(theme.cream, 0.85)} strokeWidth={4} />
        <text x={lx} y={cy + ph / 2 + 56 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, 28)}
          letterSpacing="0.26em" fill={rgba(theme.cream, 0.8)}>PASSENGER</text>
      </g>
      <g>
        <rect x={rx - aw / 2} y={cy - ah / 2} width={aw} height={ah} rx={aw * 0.16}
          fill={rgba("#05080B", 1)} stroke={rgba(theme.hero, 0.9)} strokeWidth={4} />
        <text x={rx} y={cy + ah / 2 + 56 * U} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, 28)}
          letterSpacing="0.26em" fill={rgba(theme.hero, 0.92)}>ANTENNA</text>
      </g>
    </svg>
  );
};

/* ---------- beat 78: the version that goes wrong ----------
   The two stories as two marks on the ground: the one everybody has heard, struck, and
   the one that happened, standing. No crowd, no re-enactment. */
export const Versions: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const cy = wide ? H * 0.44 : H * 0.35;
  const lx = wide ? W * 0.34 : W * 0.32, rx = wide ? W * 0.66 : W * 0.68;
  const ww = (wide ? 190 : 175) * U;
  const strike = ease(local, 0.9, 1.7);
  const rise = ease(local, 1.5, 2.4);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {/* the popular version: a window, struck through */}
      <g opacity={0.9}>
        <rect x={lx - ww / 2} y={cy - ww * 0.42} width={ww} height={ww * 0.84} rx={ww * 0.18}
          fill={rgba("#05080B", 1)} stroke={rgba(theme.cream, 0.55)} strokeWidth={4} />
        <line x1={lx - ww * 0.72} y1={cy + ww * 0.5} x2={lx + ww * 0.72} y2={cy - ww * 0.5}
          stroke={rgba(theme.hero, 0.95)} strokeWidth={7} strokeLinecap="round"
          strokeDasharray={ww * 2} strokeDashoffset={ww * 2 * (1 - strike)} />
      </g>
      {/* the version that happened: the small window, lit */}
      <g opacity={rise}>
        <rect x={rx - ww * 0.30} y={cy - ww * 0.30} width={ww * 0.60} height={ww * 0.60} rx={ww * 0.10}
          fill={rgba("#05080B", 1)} stroke={rgba(theme.hero, 0.95)} strokeWidth={5} />
        <path d={`M${rx - ww * 0.34} ${cy + ww * 0.56} L${rx - ww * 0.16} ${cy + ww * 0.74} L${rx + ww * 0.26} ${cy + ww * 0.30}`}
          fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
          opacity={rise > 0.6 ? 1 : 0} />
      </g>
    </svg>
  );
};

/* ---------- beat 79: it was not the passenger windows ----------
   The row on the aircraft, dimmed, with one line through it. The negative is the beat. */
export const RowStruck: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const U = unit(W, H);
  const len = (wide ? 960 : 700) * U;
  const cy = H * (wide ? 0.50 : 0.40);
  const dim = ease(local, 0.2, 1.0, 1, 0.30);
  const strike = ease(local, 1.0, 1.9);
  const x0 = W / 2 - len * 0.16, x1 = W / 2 + len * 0.34, y = cy - len * 0.055;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${W / 2 - len / 2} ${cy})`}>
        <Comet len={len} fill={rgba("#0C1218", 1)} rim={rgba(theme.moon3, 0.70)} windows windowGlow={dim} cockpit={false} hi="#A9BCC9" />
      </g>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={rgba(theme.hero, 0.95)} strokeWidth={7} strokeLinecap="round"
        strokeDasharray={x1 - x0} strokeDashoffset={(x1 - x0) * (1 - strike)} />
    </svg>
  );
};

/* ---------- beats 80 and 81: one sheet of metal ----------
   The same sheet twice: laid flat, then pulled. One helper so the two beats cannot drift
   apart, because 81 has to be the object 80 introduced. */
const sheetGeom = (W: number, H: number, wide: boolean) => {
  const U = unit(W, H);
  const sw = (wide ? 880 : 700) * U, sh = (wide ? 340 : 380) * U;
  const cx = W / 2, cy = H * (wide ? 0.50 : 0.36);
  const skew = 34 * U, rise = 26 * U;
  return {
    sw, sh, cx, cy, U,
    x0: cx - sw / 2, y0: cy - sh / 2,
    d: `M${cx - sw / 2} ${cy - sh / 2 + rise} L${cx + sw / 2} ${cy - sh / 2 - rise} L${cx + sw / 2} ${cy + sh / 2 - rise} L${cx - sw / 2} ${cy + sh / 2 + rise} Z`,
    skew, rise,
  };
};

export const SheetMetal: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const { fps } = useVideoConfig();
  const wide = W > H;
  const g = sheetGeom(W, H, wide);
  const settle = spring({ frame: local * fps, fps, config: { damping: 16, mass: 1.0, stiffness: 90 } });
  const drop = (1 - settle) * 46 * g.U;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      <ellipse cx={g.cx} cy={g.cy + g.sh / 2 + 24 * g.U} rx={g.sw * 0.54} ry={26 * g.U} fill="rgba(2,3,5,0.6)" />
      <g transform={`translate(0 ${drop})`} opacity={0.35 + 0.65 * settle}>
        <path d={g.d} fill={rgba("#141C24", 0.98)} stroke={rgba(theme.metalHi ?? theme.cream, 0.42)} strokeWidth={3} />
        <path d={`M${g.cx - g.sw / 2 + 14 * g.U} ${g.cy - g.sh / 2 + g.rise + 10 * g.U} L${g.cx + g.sw / 2 - 14 * g.U} ${g.cy - g.sh / 2 - g.rise + 10 * g.U}`}
          stroke={rgba(theme.metalHi ?? theme.cream, 0.16)} strokeWidth={4} />
      </g>
    </svg>
  );
};

export const Stress: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const wide = W > H;
  const g = sheetGeom(W, H, wide);
  const pull = ease(local, 0.1, 1.8);
  const draw = ease(local, 0.55, 1.9);
  const lines = 7;
  const ax0 = g.cx - g.sw / 2 - 40 * g.U - pull * 20 * g.U;
  const ax1 = g.cx + g.sw / 2 + 40 * g.U + pull * 20 * g.U;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <path d={g.d} fill={rgba("#141C24", 0.98)} stroke={rgba(theme.metalHi ?? theme.cream, 0.42)} strokeWidth={3} />
      {/* the load: one arrow each end, pulling out */}
      {[[ax0, -1], [ax1, 1]].map(([x, s], i) => (
        <g key={i} opacity={0.4 + 0.6 * pull}>
          <line x1={(x as number)} y1={g.cy} x2={(x as number) + (s as number) * 60 * g.U} y2={g.cy}
            stroke={rgba(theme.hero, 0.9)} strokeWidth={6} strokeLinecap="round" />
          <path d={`M${(x as number) + (s as number) * 60 * g.U} ${g.cy} L${(x as number) + (s as number) * 40 * g.U} ${g.cy - 14 * g.U} L${(x as number) + (s as number) * 40 * g.U} ${g.cy + 14 * g.U} Z`}
            fill={rgba(theme.hero, 0.95)} />
        </g>
      ))}
      {/* the stress: straight lines all the way through */}
      {Array.from({ length: lines }, (_, i) => {
        const y = g.cy - g.sh / 2 + (g.sh / (lines - 1)) * i;
        const wob = (y - g.cy) * (g.rise / (g.sh / 2));
        return (
          <line key={i} x1={g.cx - g.sw / 2 + 10 * g.U} y1={y + wob + 4 * g.U} x2={g.cx + g.sw / 2 - 10 * g.U} y2={y - wob + 4 * g.U}
            stroke={rgba(theme.cream, 0.62)} strokeWidth={3} strokeDasharray={g.sw} strokeDashoffset={g.sw * (1 - draw)} />
        );
      })}
    </svg>
  );
};
