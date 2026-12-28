import React from "react";
import { interpolate, spring, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { rgba, useCanvas } from "../ep1/kit";
import { capP, unit } from "../ep1/geom";
import { Comet } from "../ep1/Side";
import { Floor, StormDefs, StormMass, coastPath, useLocal } from "./parts4";

/* ---------- minute 4, first half: the consequence opens ----------
   Each frame is a pure component of local time and canvas. Sizes come off unit() or
   capP(), and the wide cut carries its own sizes and balance instead of being the
   portrait drawing scaled up. */

/* ---------- beat 49: two dates a year apart ---------- */
export const YearPair: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const { fps } = useVideoConfig();
  const s1 = spring({ frame: (local - 0.10) * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });
  const s2 = spring({ frame: (local - 1.30) * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });
  const tie = interpolate(local, [0.80, 1.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const yearSize = capP(W, H, wide ? 132 : 92);
  const kicker = capP(W, H, wide ? 40 : 32);

  /* portrait stacks the two dates on the centre line and the year sits between them;
     the wide cut lays them side by side and the year spans the gap. */
  const yA = H * (wide ? 0.42 : 0.205);
  const yB = H * (wide ? 0.42 : 0.435);
  const xA = wide ? W * 0.30 : W / 2;
  const xB = wide ? W * 0.70 : W / 2;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Floor y={H * (wide ? 0.80 : 0.575)} />
      <g opacity={Math.min(1, s1 * 1.2)} transform={`translate(0 ${(1 - s1) * 18})`}>
        <text x={xA} y={yA - yearSize * 1.05} textAnchor="middle" fontFamily="CapBold" fontSize={kicker} letterSpacing="0.28em"
          fill={rgba(theme.cream, 0.72)}>2 MAY 1952</text>
        <text x={xA} y={yA} textAnchor="middle" fontFamily="NumAnton" fontSize={yearSize} fill={rgba(theme.cream, 0.92)}>1952</text>
        <text x={xA} y={yA + kicker * 1.9} textAnchor="middle" fontFamily="CapBold" fontSize={kicker * 0.78} letterSpacing="0.26em"
          fill={rgba(theme.cream, 0.58)}>FIRST PASSENGER FLIGHT</text>
      </g>
      {/* the year between them, drawn as one gold span: the interval is the subject */}
      {wide ? (
        <g opacity={tie}>
          <line x1={xA + W * 0.085} y1={yA - yearSize * 0.18} x2={xA + W * 0.085 + (xB - xA - W * 0.17) * tie} y2={yA - yearSize * 0.18}
            stroke={rgba(theme.hero, 0.95)} strokeWidth={5} strokeLinecap="round" />
          <line x1={xB - W * 0.085} y1={yA - yearSize * 0.5} x2={xB - W * 0.085} y2={yA + yearSize * 0.14} stroke={rgba(theme.hero, 0.95)} strokeWidth={5} />
          <text x={(xA + xB) / 2} y={yA - yearSize * 0.42} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, 40)}
            letterSpacing="0.26em" fill={rgba(theme.hero, 0.95)}>ONE YEAR</text>
        </g>
      ) : (
        <g opacity={tie}>
          <line x1={W / 2} y1={yA + kicker * 2.5} x2={W / 2} y2={yA + kicker * 2.5 + (yB - yA - yearSize * 1.5 - kicker * 2.5) * tie}
            stroke={rgba(theme.hero, 0.95)} strokeWidth={5} strokeLinecap="round" />
          <line x1={W / 2 - 26 * U} y1={yB - yearSize * 1.5} x2={W / 2 + 26 * U} y2={yB - yearSize * 1.5} stroke={rgba(theme.hero, 0.95)} strokeWidth={5} />
          <text x={W / 2 + 46 * U} y={(yA + yB) / 2} fontFamily="CapBold" fontSize={capP(W, H, 26)} letterSpacing="0.24em"
            fill={rgba(theme.hero, 0.95)}>ONE YEAR</text>
        </g>
      )}
      <g opacity={Math.min(1, s2 * 1.2)} transform={`translate(0 ${(1 - s2) * 18})`}>
        <text x={xB} y={yB - yearSize * 1.05} textAnchor="middle" fontFamily="CapBold" fontSize={kicker} letterSpacing="0.28em"
          fill={rgba(theme.cream, 0.72)}>2 MAY 1953</text>
        <text x={xB} y={yB} textAnchor="middle" fontFamily="NumAnton" fontSize={yearSize} fill={rgba(theme.cream, 0.98)}>1953</text>
        <text x={xB} y={yB + kicker * 1.9} textAnchor="middle" fontFamily="CapBold" fontSize={kicker * 0.78} letterSpacing="0.26em"
          fill={rgba(theme.cream, 0.58)}>THE DAY IT BEGAN</text>
      </g>
    </svg>
  );
};

/* ---------- beat 50: the first loss, into a storm ----------
   No debris: the silhouette holds, the path line breaks and stops. The event is carried by
   the path, which is what the package decided for every break-up in the episode. */
export const StormBreak: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const climb = interpolate(local, [0.10, 2.30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const draw = interpolate(local, [0.05, 1.90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const brk = interpolate(local, [2.05, 2.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stop = interpolate(local, [2.45, 3.30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0.8, 0.3, 1) });

  const len = (wide ? 660 : 430) * U;
  /* the aircraft flies in from inside the frame, not from beyond its edge: its own length is
     added to the start of the run, so at the first frame its tail is still 3 per cent in */
  const x0 = W * 0.03 + len * 0.5, y0 = H * (wide ? 0.66 : 0.545);
  const x1 = W * (wide ? 0.46 : 0.44), y1 = H * (wide ? 0.30 : 0.285);
  const ax = x0 + (x1 - x0) * climb, ay = y0 + (y1 - y0) * climb;
  /* the break sits on the drawn path, a third of the way past the aircraft's start */
  const bx = x0 + (x1 - x0) * 0.62, by = y0 + (y1 - y0) * 0.62;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <StormDefs />
      {/* the storm the aircraft climbs into */}
      <StormMass x={W * (wide ? 0.72 : 0.68)} y={H * (wide ? 0.34 : 0.30)} w={W * (wide ? 0.46 : 0.66)} h={H * (wide ? 0.30 : 0.18)} o={0.92} blur={20} />
      <StormMass x={W * (wide ? 0.88 : 0.84)} y={H * (wide ? 0.52 : 0.44)} w={W * (wide ? 0.30 : 0.46)} h={H * (wide ? 0.22 : 0.13)} o={0.8} blur={14} />
      <StormMass x={W * (wide ? 0.58 : 0.54)} y={H * (wide ? 0.21 : 0.205)} w={W * (wide ? 0.30 : 0.42)} h={H * (wide ? 0.16 : 0.10)} o={0.62} blur={30} />

      {/* the path, drawn under the aircraft: the flown part, then the gap, then the stub */}
      <g>
        <line x1={x0} y1={y0} x2={x0 + (bx - x0) * Math.min(1, draw / 0.62)} y2={y0 + (by - y0) * Math.min(1, draw / 0.62)}
          stroke={rgba(theme.hero, 0.9)} strokeWidth={wide ? 5 : 6} strokeLinecap="round" />
        <line x1={bx + 26 * U} y1={by - 16 * U} x2={bx + 26 * U + 150 * U * stop} y2={by - 16 * U - 96 * U * stop}
          stroke={rgba(theme.hero, 0.9 * stop)} strokeWidth={wide ? 5 : 6} strokeLinecap="round" strokeDasharray="14 12" />
        <circle cx={bx} cy={by} r={7 * U * brk} fill="none" stroke={rgba(theme.cream, 0.85 * brk)} strokeWidth={3} />
      </g>

      {/* the aircraft: one silhouette, nose right, climbing and holding. The x is clamped so
          the tail can never leave the frame on the first frames of the beat, whatever the
          climb curve is doing: the measurement caught it at 0 px at 5.0 s. */}
      <g transform={`translate(${Math.max(ax - len * 0.5, W * 0.05)} ${ay - 30 * U}) rotate(${-8 * (1 - climb) - 4} ${len * 0.5} 0)`}>
        <Comet len={len} fill={rgba("#DCE6EC", 0.95)} hi="#FFFFFF" cockpit={false} windows />
      </g>
    </svg>
  );
};

/* ---------- beat 51: forty-three people, and what it was not ---------- */
export const Count43: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const { fps } = useVideoConfig();
  const s = spring({ frame: (local - 0.10) * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });
  const word = interpolate(local, [0.85, 1.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const cross = interpolate(local, [1.55, 1.95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });

  const numSize = capP(W, H, wide ? 210 : 150);
  const wordSize = capP(W, H, wide ? 54 : 40);
  const cy = H * (wide ? 0.36 : 0.275);
  const wy = H * (wide ? 0.58 : 0.395);
  /* the word's own width, so the cross lands on the letters and not near them */
  const wWord = wordSize * (0.545 * 7 + 0.2) + wordSize * 0.34 * 6;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Floor y={H * (wide ? 0.80 : 0.575)} />
      <g opacity={Math.min(1, s * 1.2)} transform={`translate(0 ${(1 - s) * 22})`}>
        <text x={W / 2} y={cy} textAnchor="middle" fontFamily="NumAnton" fontSize={numSize} fill={rgba(theme.cream, 0.97)}>43</text>
        <text x={W / 2} y={cy + capP(W, H, wide ? 40 : 34)} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 38 : 32)}
          letterSpacing="0.34em" fill={rgba(theme.cream, 0.62)}>PEOPLE</text>
      </g>
      <g opacity={word}>
        <text x={W / 2} y={wy} textAnchor="middle" fontFamily="CapBold" fontSize={wordSize} letterSpacing="0.30em"
          fill={rgba(theme.cream, 0.9)}>FATIGUE</text>
        {/* the cross is the only gold object in the frame, and it is the sentence */}
        <line x1={W / 2 - wWord / 2} y1={wy - wordSize * 0.05} x2={W / 2 - wWord / 2 + wWord * cross} y2={wy - wordSize * 0.05 - wordSize * 0.56 * cross}
          stroke={rgba(theme.hero, 0.96)} strokeWidth={wide ? 7 : 6} strokeLinecap="round" />
      </g>
      <text x={W / 2} y={wy + wordSize * 2.2} textAnchor="middle" fontFamily="CapBold" fontSize={capP(W, H, wide ? 34 : 28)} letterSpacing="0.28em"
        fill={rgba(theme.cream, 0.55 * word)}>WEATHER</text>
    </svg>
  );
};

/* ---------- beat 52: the weather, and how it was flown ---------- */
export const Gust: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const draw = interpolate(local, [0.10, 1.50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const arrow = interpolate(local, [0.95, 1.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
  const bend = interpolate(local, [1.55, 2.70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });

  const x0 = W * (wide ? 0.12 : 0.10), y0 = H * (wide ? 0.66 : 0.535);
  const x1 = W * (wide ? 0.88 : 0.90), y1 = H * (wide ? 0.26 : 0.235);
  const gustX = W * (wide ? 0.40 : 0.38);
  const N = 80;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    if (k > draw) break;
    const x = x0 + (x1 - x0) * k;
    const base = y0 + (y1 - y0) * k;
    /* the shove: past the gust the line sags, and the sag grows with the bend */
    const shove = Math.max(0, (x - gustX) / (x1 - gustX));
    pts.push(`${x} ${base + shove * shove * H * 0.16 * bend}`);
  }

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <StormDefs />
      <StormMass x={W * (wide ? 0.62 : 0.60)} y={H * (wide ? 0.34 : 0.30)} w={W * (wide ? 0.42 : 0.62)} h={H * (wide ? 0.26 : 0.16)} o={0.9} blur={20} />
      <StormMass x={W * (wide ? 0.82 : 0.82)} y={H * (wide ? 0.26 : 0.225)} w={W * (wide ? 0.26 : 0.40)} h={H * (wide ? 0.18 : 0.11)} o={0.62} blur={30} />
      <polyline points={pts.join(" ")} fill="none" stroke={rgba(theme.hero, 0.92)} strokeWidth={wide ? 5 : 6}
        strokeLinejoin="round" strokeLinecap="round" />
      {/* the gust, the only other marked object: it is the cause, so it gets the arrow */}
      <g opacity={arrow}>
        <line x1={gustX - W * 0.16} y1={H * (wide ? 0.50 : 0.40)} x2={gustX - W * 0.16 + W * 0.20 * arrow} y2={H * (wide ? 0.50 : 0.40)}
          stroke={rgba(theme.cream, 0.85)} strokeWidth={wide ? 4 : 5} strokeLinecap="round" />
        <path d={`M${gustX - W * 0.16 + W * 0.20 * arrow} ${H * (wide ? 0.50 : 0.40)} l${-18 * U} ${-13 * U} M${gustX - W * 0.16 + W * 0.20 * arrow} ${H * (wide ? 0.50 : 0.40)} l${-18 * U} ${13 * U}`}
          fill="none" stroke={rgba(theme.cream, 0.85)} strokeWidth={wide ? 4 : 5} strokeLinecap="round" />
        <text x={gustX - W * 0.16} y={H * (wide ? 0.455 : 0.365)} fontFamily="CapBold" fontSize={capP(W, H, wide ? 34 : 28)} letterSpacing="0.26em"
          fill={rgba(theme.cream, 0.7)}>GUST</text>
      </g>
    </svg>
  );
};

/* ---------- beat 53: the held breath ----------
   In the wide cut the night, the moon and the ground are the shell's, as in every other wide
   beat. The portrait cut draws the night only where the pattern is an empty place, so here
   it brings its own moon and its own floor, both inside the margins. */
export const NightHold: React.FC<{ start: number }> = () => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const wide = W > H;
  const U = unit(W, H);
  const mx = W * 0.30, my = H * (wide ? 0.17 : 0.155), mr = (wide ? 104 : 92) * U;
  return (
    <>
      <div style={{
        position: "absolute", left: 0, right: 0, top: H * 0.44, height: H * 0.20,
        background: "radial-gradient(ellipse at 50% 50%, rgba(12,18,24,0.45) 0%, rgba(12,18,24,0) 72%)",
      }} />
      {!wide ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="moonHalo">
              <stop offset="0%" stopColor={rgba(theme.moonCore ?? theme.cream, 0.30)} />
              <stop offset="26%" stopColor={rgba(theme.moonCore ?? theme.cream, 0.13)} />
              <stop offset="100%" stopColor={rgba(theme.moonCore ?? theme.cream, 0)} />
            </radialGradient>
          </defs>
          <circle cx={mx} cy={my} r={mr * 4.2} fill="url(#moonHalo)" />
          <circle cx={mx} cy={my} r={mr} fill={rgba("#D9D3C6", 0.92)} />
          <circle cx={mx + mr * 0.22} cy={my - mr * 0.16} r={mr * 0.72} fill={rgba("#B9B3A6", 0.35)} />
          <line x1={W * 0.06} y1={H * 0.50} x2={W * 0.94} y2={H * 0.50} stroke={rgba(theme.cream, 0.22)} strokeWidth={3} />
          {[0.06, 0.20, 0.34, 0.46, 0.58, 0.70, 0.82].map((f, i) => (
            <line key={i} x1={W * f} y1={H * 0.50} x2={W * f + 4 * U} y2={H * 0.50 - (12 + (i % 3) * 7) * U}
              stroke={rgba(theme.cream, 0.20)} strokeWidth={2} />
          ))}
        </svg>
      ) : null}
    </>
  );
};

/* ---------- beats 54 and 61: a registration, and where it was going ---------- */
export const RegCard: React.FC<{
  start: number; kicker: string; reg: string; from?: string; to?: string;
}> = ({ start, kicker, reg, from, to }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const { fps } = useVideoConfig();
  const s = spring({ frame: (local - 0.08) * fps, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });
  const route = interpolate(local, [1.10, 2.90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });

  const regSize = capP(W, H, wide ? 150 : 108);
  const kick = capP(W, H, wide ? 40 : 32);
  const ky = H * (wide ? 0.20 : 0.165);
  const ry = H * (wide ? 0.36 : 0.265);
  const rx0 = W * (wide ? 0.20 : 0.16), ry0 = H * (wide ? 0.62 : 0.435);
  const rx1 = W * (wide ? 0.84 : 0.86), ry1 = H * (wide ? 0.74 : 0.515);
  const rl = Math.hypot(rx1 - rx0, ry1 - ry0);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Floor y={H * (wide ? 0.80 : 0.575)} />
      <g opacity={Math.min(1, s * 1.2)} transform={`translate(0 ${(1 - s) * 20})`}>
        <text x={W / 2} y={ky} textAnchor="middle" fontFamily="CapBold" fontSize={kick} letterSpacing="0.30em"
          fill={rgba(theme.cream, 0.66)}>{kicker}</text>
        <text x={W / 2} y={ry} textAnchor="middle" fontFamily="NumAnton" fontSize={regSize} fill={rgba(theme.cream, 0.98)}
          letterSpacing="0.02em">{reg}</text>
      </g>
      {from && to ? (
        <g>
          <line x1={rx0} y1={ry0} x2={rx1} y2={ry1} stroke={rgba(theme.hero, 0.26)} strokeWidth={wide ? 4 : 5}
            strokeDasharray="12 14" strokeLinecap="round" />
          <line x1={rx0} y1={ry0} x2={rx0 + (rx1 - rx0) * route} y2={ry0 + (ry1 - ry0) * route}
            stroke={rgba(theme.hero, 0.92)} strokeWidth={wide ? 5 : 6} strokeLinecap="round" />
          <circle cx={rx0} cy={ry0} r={11 * U} fill="none" stroke={rgba(theme.hero, 0.8)} strokeWidth={4} />
          <circle cx={rx0} cy={ry0} r={4.5 * U} fill={rgba(theme.cream, 0.85)} />
          <text x={rx0 + 24 * U} y={ry0 - 20 * U} fontFamily="CapBold" fontSize={capP(W, H, wide ? 38 : 30)} letterSpacing="0.22em"
            fill={rgba(theme.cream, 0.85)}>{from}</text>
          <g opacity={interpolate(route, [0.9, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <circle cx={rx1} cy={ry1} r={9 * U} fill={rgba(theme.cream, 0.9)} />
            <text x={rx1 - 22 * U} y={ry1 + 44 * U} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, wide ? 38 : 30)}
              letterSpacing="0.22em" fill={rgba(theme.cream, 0.85)}>{to}</text>
          </g>
        </g>
      ) : null}
    </svg>
  );
};

/* ---------- beat 55: twenty minutes out, twenty-seven thousand feet ---------- */
export const ClimbStrip: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const climb = interpolate(local, [0.10, 1.70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const hand = interpolate(local, [0.30, 1.90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });

  const sx = wide ? W * 0.225 : W * 0.225;
  const top = H * (wide ? 0.155 : 0.145), bot = H * (wide ? 0.74 : 0.565);
  const yFor = (ft: number) => interpolate(ft, [0, 40000], [bot, top]);
  const acY = interpolate(climb, [0, 1], [yFor(0), yFor(27000)]);
  const acLen = (wide ? 300 : 250) * U;
  const cx = wide ? W * 0.70 : W * 0.66, cyc = H * (wide ? 0.55 : 0.47), R = (wide ? 150 : 118) * U;
  const figX = wide ? W * 0.50 : W * 0.66, figY = wide ? H * 0.27 : H * 0.335;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {/* the strip */}
      <rect x={sx - 3} y={top} width={6} height={bot - top} fill={rgba(theme.cream, 0.35)} />
      {[0, 10000, 20000, 30000, 40000].map((ft) => (
        <g key={ft}>
          <line x1={sx - 26} y1={yFor(ft)} x2={sx + 26} y2={yFor(ft)} stroke={rgba(theme.cream, 0.5)} strokeWidth={2} />
          <text x={sx - 40} y={yFor(ft) + 11} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, wide ? 32 : 30)}
            fill={rgba(theme.cream, ft === 0 ? 0.82 : 0.92)}>{ft === 0 ? "0" : `${ft / 1000}k`}</text>
        </g>
      ))}
      <text x={sx - 40} y={top - capP(W, H, wide ? 34 : 30) * 1.15} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, wide ? 30 : 28)}
        letterSpacing="0.22em" fill={rgba(theme.hero, 0.95)}>FEET</text>

      {/* the mark at twenty-seven thousand, drawn before the aircraft so no dash crosses skin */}
      <g opacity={interpolate(climb, [0.15, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <line x1={sx - 44} y1={yFor(27000)} x2={sx + (wide ? 470 : 330) * U} y2={yFor(27000)} stroke={rgba(theme.hero, 0.9)}
          strokeWidth={3} strokeDasharray="10 10" />
        <text x={figX} y={figY} textAnchor={wide ? "start" : "middle"} fontFamily="NumAnton" fontSize={capP(W, H, wide ? 58 : 48)}
          fill={rgba(theme.cream, 0.96)}>27,000<tspan fontFamily="CapBold" fontSize={capP(W, H, wide ? 26 : 22)} letterSpacing="0.28em"
            fill={rgba(theme.hero, 0.92)} dx={14} dy={-4}>FEET</tspan></text>
      </g>

      {/* the aircraft rides the strip, its underside resting on the mark */}
      <g transform={`translate(${sx + (wide ? 70 : 54) * U} ${acY - 88 * acLen / 1000})`}>
        <Comet len={acLen} fill={rgba("#DCE6EC", 0.95)} cockpit={false} hi="#FFFFFF" />
      </g>

      {/* the clock: twenty minutes out, and labelled, so it says what it counts */}
      <g transform={`translate(${cx} ${cyc})`}>
        <circle r={R} fill={rgba("#0D141A", 0.92)} stroke={rgba(theme.metalLo ?? theme.skin.lo, 0.5)} strokeWidth={4} />
        <circle r={R * 0.9} fill="none" stroke={rgba(theme.cream, 0.12)} strokeWidth={2} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          return <line key={i} x1={Math.cos(a) * R * 0.76} y1={Math.sin(a) * R * 0.76} x2={Math.cos(a) * R * 0.84} y2={Math.sin(a) * R * 0.84}
            stroke={rgba(theme.cream, 0.45)} strokeWidth={3} />;
        })}
        <line x1={0} y1={0} x2={Math.cos(hand * Math.PI * 2 / 3 - Math.PI / 2) * R * 0.68} y2={Math.sin(hand * Math.PI * 2 / 3 - Math.PI / 2) * R * 0.68}
          stroke={rgba(theme.hero, 0.95)} strokeWidth={9} strokeLinecap="round" />
        <circle r={11 * U} fill={rgba(theme.cream, 0.9)} />
        <text y={R + capP(W, H, wide ? 42 : 34)} textAnchor="middle" fontFamily="NumAnton" fontSize={capP(W, H, wide ? 46 : 40)}
          fill={rgba(theme.cream, 0.95)}>{Math.round(hand * 20)} MIN</text>
        <text y={R + capP(W, H, wide ? 42 : 34) + capP(W, H, wide ? 34 : 28)} textAnchor="middle" fontFamily="CapBold"
          fontSize={capP(W, H, wide ? 26 : 22)} letterSpacing="0.26em" fill={rgba(theme.cream, 0.5)}>OUT</text>
      </g>
    </svg>
  );
};

/* ---------- beat 56: the transmission stops, the aircraft comes down ---------- */
export const RadioTrace: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const local = useLocal(start);
  const U = unit(W, H);
  const wide = W > H;
  const run = interpolate(local, [0.10, 1.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const fall = interpolate(local, [1.90, 3.40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });

  const tx0 = W * (wide ? 0.14 : 0.11), tx1 = W * (wide ? 0.86 : 0.89);
  const ty = H * (wide ? 0.20 : 0.185);
  const amp = (wide ? 26 : 22) * U;
  const N = 120;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    if (k > run) break;
    const x = tx0 + (tx1 - tx0) * k;
    /* a carrier with content, then it flattens: the last fifth is a dead line */
    const live = k < 0.78 ? 1 : 1 - (k - 0.78) / 0.22;
    const y = ty + Math.sin(k * 46) * amp * 0.5 * live + Math.sin(k * 17 + 1) * amp * 0.42 * live;
    pts.push(`${x} ${y}`);
  }
  const endX = tx0 + (tx1 - tx0) * Math.min(run, 1);
  const coastY = H * (wide ? 0.60 : 0.44), coastD = H * (wide ? 0.10 : 0.075);
  const elbaX = W * (wide ? 0.60 : 0.62);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <StormDefs />
      {/* the trace */}
      <line x1={tx0} y1={ty} x2={tx1} y2={ty} stroke={rgba(theme.cream, 0.10)} strokeWidth={2} />
      <polyline points={pts.join(" ")} fill="none" stroke={rgba(theme.cream, 0.85)} strokeWidth={3} strokeLinejoin="round" />
      {/* the end of it: one tick, then nothing */}
      <g opacity={run > 0.97 ? 1 : 0}>
        <line x1={endX} y1={ty - amp * 1.3} x2={endX} y2={ty + amp * 1.3} stroke={rgba(theme.hero, 0.95)} strokeWidth={4} />
        <text x={endX - 24 * U} y={ty - amp * 1.6} textAnchor="end" fontFamily="CapBold" fontSize={capP(W, H, wide ? 30 : 26)} letterSpacing="0.24em"
          fill={rgba(theme.hero, 0.9)}>LOST</text>
      </g>

      {/* the coast, and the island the wreckage comes down off */}
      <path d={coastPath(W, H, W * (wide ? 0.10 : 0.06), W * (wide ? 0.92 : 0.94), coastY, coastD)} fill={rgba("#0B1118", 0.85)}
        stroke={rgba(theme.cream, 0.30)} strokeWidth={3} />
      <circle cx={elbaX} cy={coastY + coastD * 0.2} r={9 * U} fill={rgba(theme.cream, 0.9)} />
      <text x={elbaX + 20 * U} y={coastY + coastD * 0.2 - 22 * U} fontFamily="CapBold" fontSize={capP(W, H, wide ? 34 : 28)}
        letterSpacing="0.24em" fill={rgba(theme.cream, 0.85)}>ELBA</text>

      {/* the descent: from the cut transmission to the island */}
      <g opacity={fall}>
        <path d={`M${endX} ${ty + amp * 1.2} C ${endX + 40 * U} ${ty + (coastY - ty) * 0.5}, ${elbaX - 90 * U} ${coastY - coastD * 0.9}, ${elbaX} ${coastY + coastD * 0.2 - 10 * U}`}
          fill="none" stroke={rgba(theme.hero, 0.9)} strokeWidth={wide ? 4 : 5} strokeLinecap="round"
          strokeDasharray="16 12" {...{ strokeDashoffset: 0 }} style={{ opacity: fall }} />
      </g>
    </svg>
  );
};
