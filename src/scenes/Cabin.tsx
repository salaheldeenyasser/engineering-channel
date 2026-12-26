import React from "react";
import {
  AbsoluteFill, Audio, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from "remotion";
import { useLook } from "../theme";


const rgba = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const W = 1080, H = 1920;
const CX = 540, CY = 800;

/* ---------- geometry: superellipse hull, re-solved every frame ---------- */
const sup = (rx: number, ry: number, n: number, N = 120) => {
  let d = "";
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    const x = rx * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    const y = ry * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    d += (i ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
  }
  return d + "Z";
};

/* ---------- pressure cycle ---------- */
const CYCLES: [number, number][] = [
  [1.0, 3.3], [3.7, 5.5], [5.9, 7.4], [7.8, 9.0], [9.4, 10.4], [10.8, 11.7],
];
const PULSES: number[] = (() => {
  const p = CYCLES.map(([a, b]) => a + (b - a) * 0.45);
  for (let t = 13.6; t < 27.2; t += 0.72) p.push(t);
  return p;
})();

const inflateAt = (sec: number) => {
  for (const [a, b] of CYCLES) {
    if (sec >= a && sec <= b) {
      const up = a + (b - a) * 0.45;
      if (sec <= up) {
        const k = (sec - a) / (up - a);
        // overshoot on the way in: weight, not a linear ramp
        return interpolate(k, [0, 1], [0.06, 1.06], { easing: Easing.bezier(0.22, 1.4, 0.36, 1) });
      }
      const k = (sec - up) / (b - up);
      return interpolate(k, [0, 1], [1.06, 0.05], { easing: Easing.bezier(0.4, 0, 0.2, 1) });
    }
  }
  // after the cycles the skin stays part-inflated and swells once more
  if (sec > 11.9) {
    return interpolate(sec, [11.9, 16.5, 22, 27.5], [0.12, 0.9, 0.42, 0.86],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  }
  return 0.05;
};

/* ---------- captions (timed to the narration for this stretch) ---------- */
type Word = [string, "n" | "h" | "r"];
const CARDS: { s: number; d: number; lines: Word[][] }[] = [
  { s: 0.05, d: 3.9, lines: [[["Every", "n"], ["flight,", "n"], ["it", "n"], ["inflates.", "h"], ["Every", "n"], ["landing,", "n"], ["it", "n"], ["deflates.", "n"]]] },
  { s: 4.54, d: 2.0, lines: [[["One", "n"], ["flight,", "n"], ["one", "n"], ["cycle.", "h"]]] },
  { s: 7.26, d: 2.31, lines: [[["The", "n"], ["skin", "n"], ["of", "n"], ["an", "n"], ["airliner", "n"], ["is", "n"], ["a", "n"], ["balloon", "h"]]] },
  { s: 9.65, d: 3.17, lines: [[["that", "n"], ["gets", "n"], ["pumped", "h"], ["up", "n"], ["and", "n"], ["let", "n"], ["down", "n"], ["several", "n"], ["times", "n"], ["a", "n"], ["day,", "n"]]] },
  { s: 12.9, d: 2.29, lines: [[["for", "n"], ["decades.", "h"], ["And", "n"], ["in", "n"], ["1950,", "n"]]] },
  { s: 15.27, d: 4.11, lines: [[["nobody", "n"], ["had", "n"], ["ever", "n"], ["done", "n"], ["that", "n"], ["thousands", "h"], ["of", "n"], ["times", "n"], ["before.", "n"]]] },
  { s: 19.82, d: 2.5, lines: [[["The", "n"], ["piston", "n"], ["airliners", "n"], ["flew", "n"], ["much", "h"], ["lower,", "n"]]] },
  { s: 22.74, d: 4.2, lines: [[["so", "n"], ["their", "n"], ["balloons", "n"], ["were", "h"], ["softer.", "n"]]] },
];


/* ---------- staging: paper-theatre depth planes (variant B) ---------- */
const Staging: React.FC<{ phase: "sky" | "ground" | "band" }> = ({ phase }) => {
  const { theme, L } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const st = L.staging;

  if (phase === "sky") {
    if (!st.moon && !st.rain) return null;
    const mx = (st.moonX / 100) * W, my = (st.moonY / 100) * H;
    const drops = Array.from({ length: 90 }, (_, i) => {
      const a = (i * 37) % 100, b = (i * 61) % 100, c = (i * 17) % 100;
      const x = (a / 100) * W * 1.3 - 120;
      const y = ((b / 100) * H + sec * (900 + c * 6)) % (H + 260) - 130;
      return { x: x - y * 0.22, y, len: 40 + c * 1.1, w: c > 55 ? 3 : 2, o: 0.10 + (c / 100) * 0.22 };
    });
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <AbsoluteFill style={{
          background: `linear-gradient(180deg, ${theme.base} 0%, ${(theme as any).night2 ?? theme.cool} 46%, ${theme.deep} 100%)`,
          opacity: 0.92,
        }} />
        {st.halo ? (
          <div style={{
            position: "absolute", left: mx - st.moonR * 4.6, top: my - st.moonR * 4.6,
            width: st.moonR * 9.2, height: st.moonR * 9.2, borderRadius: "50%",
            background: `radial-gradient(circle, ${rgba((theme as any).moonCore ?? theme.cream, 0.34)} 0%, ${rgba((theme as any).moon3 ?? theme.cool, 0.18)} 26%, ${rgba((theme as any).moon3 ?? theme.cool, 0)} 66%)`,
          }} />
        ) : null}
        {st.moon ? (
          <div style={{
            position: "absolute", left: mx - st.moonR, top: my - st.moonR, width: st.moonR * 2, height: st.moonR * 2,
            borderRadius: "50%",
            background: `radial-gradient(circle at 42% 38%, ${(theme as any).moonCore ?? theme.cream} 0%, ${(theme as any).moon3 ?? theme.cream} 58%, ${(theme as any).moon1 ?? theme.cool} 100%)`,
            boxShadow: `0 0 ${st.moonR}px ${rgba((theme as any).moon3 ?? theme.cream, 0.35)}`,
          }} />
        ) : null}
        {st.moon && (st as any).cloudBand ? (
          <div style={{ position: "absolute", left: mx - st.moonR * 2.4, top: my - st.moonR * 0.4, width: st.moonR * 4.8, height: st.moonR * 1.2 }}>
            {[
              { dx: 0.05, dy: 0.46, w: 3.0, h: 0.34, o: 0.62, b: 18 },
              { dx: 0.55, dy: 0.40, w: 2.2, h: 0.26, o: 0.5, b: 22 },
              { dx: -0.5, dy: 0.52, w: 2.0, h: 0.24, o: 0.45, b: 20 },
            ].map((c, i) => {
              const drift = (st as any).cloudDrift ? Math.sin(sec * 0.06 + i * 1.7) * st.moonR * 0.10 : 0;
              return (
                <div key={i} style={{
                  position: "absolute",
                  left: (0.6 + c.dx) * st.moonR + drift,
                  top: c.dy * st.moonR,
                  width: c.w * st.moonR, height: c.h * st.moonR,
                  borderRadius: "50%",
                  background: rgba(theme.base, c.o),
                  filter: `blur(${c.b}px)`,
                }} />
              );
            })}
          </div>
        ) : null}
        {st.rain ? (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            {drops.map((d, i) => (
              <line key={i} x1={d.x} y1={d.y} x2={d.x + d.len * 0.22} y2={d.y + d.len}
                stroke={rgba((theme as any).moon3 ?? theme.cream, d.o)} strokeWidth={d.w} strokeLinecap="round" />
            ))}
          </svg>
        ) : null}
      </AbsoluteFill>
    );
  }

  // receding rain-lit ground: the cabin stands somewhere, and casts its shadow back
  if (phase === "ground") {
    if (!(st as any).ground) return null;
    const hz = (st as any).groundHorizon;
    const sh = (st as any).shadowLen;
    const depth = H - hz;
    const streaks = Array.from({ length: 26 }, (_, i) => {
      const k = (i * 47) % 100;
      const y = hz + Math.pow(k / 100, 1.7) * depth;
      const w = 40 + (k / 100) * 320;
      return { y, w, o: 0.05 + (k / 100) * 0.10, x: ((i * 61) % 100) / 100 * W };
    });
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <AbsoluteFill style={{
          top: hz - 60, height: H - hz + 60,
          background: `linear-gradient(180deg, ${rgba((theme as any).groundFrom ?? theme.cool, 0)} 0%, ${rgba((theme as any).groundFrom ?? theme.cool, 0.55)} 12%, ${rgba((theme as any).groundFrom ?? theme.cool, 0.85)} 34%, ${rgba((theme as any).groundTo ?? theme.red, 0.7)} 78%, ${rgba((theme as any).groundTo ?? theme.red, 0.45)} 100%)`,
          filter: "blur(18px)",
        }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* moonlight lying on the ground, so a shadow has something to fall on */}
          <ellipse cx={CX + 40} cy={hz + 90} rx={W * 0.72} ry={120}
            fill={rgba((theme as any).moon3 ?? theme.cream, 0.16)} filter="url(#groundBlur)" />
          <ellipse cx={CX - 300 * unit(W, H)} cy={hz + 210 * unit(W, H)} rx={W * 0.5} ry={90 * unit(W, H)}
            fill={rgba((theme as any).groundFrom ?? theme.cool, 0.5)} filter="url(#groundBlur)" />
          {/* the cabin's shadow thrown back into the ground */}
          <g filter="url(#groundBlur)" opacity={(st as any).shadowOpacity}>
            <polygon
              points={`${CX - 210},${hz + 10} ${CX + 210},${hz + 10} ${CX + 150 + 300 * sh},${H} ${CX - 150 - 380 * sh},${H}`}
              fill="rgba(3,5,8,0.92)" />
          </g>
          {/* wet sheen streaks lying on the ground */}
          {streaks.map((k, i) => (
            <rect key={i} x={k.x - k.w / 2} y={k.y} width={k.w} height={2} rx={1}
              fill={rgba((theme as any).moon3 ?? theme.cream, k.o)} />
          ))}
          {/* horizon line, soft */}
          <rect x={0} y={hz - 1} width={W} height={2} fill={rgba((theme as any).moon3 ?? theme.cream, 0.10)} />
        </svg>
        <AbsoluteFill style={{
          top: hz - 120, height: 240,
          background: `linear-gradient(180deg, ${rgba(theme.base, 0)} 0%, ${rgba((theme as any).groundFrom ?? theme.cool, (st as any).hazeMid)} 55%, ${rgba(theme.base, 0)} 100%)`,
          filter: "blur(28px)",
        }} />
      </AbsoluteFill>
    );
  }

  // foreground silhouette band: holds still while the midground drifts
  if (!st.band) return null;
  const h = st.bandHeight;
  const blades = Array.from({ length: 64 }, (_, i) => {
    const x = (i / 63) * W;
    const seed = (i * 53) % 97;
    const tall = h * (0.35 + (seed / 97) * 0.9);
    const sway = Math.sin(sec * 0.9 + i * 0.7) * (6 + (seed % 11));
    return { x, tall, sway, w: 6 + (seed % 7) };
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{
        background: `linear-gradient(180deg, ${rgba(theme.base, 0)} 0%, ${rgba((theme as any).brown1 ?? theme.red, 0.55)} 34%, ${rgba((theme as any).brown2 ?? theme.red, 0.85)} 68%, ${(theme as any).brown1 ?? theme.red} 100%)`,
        top: H - h * 1.15, height: h * 1.15,
      }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {blades.map((b, i) => (
          <path key={i} d={`M${b.x} ${H} Q${b.x + b.sway * 0.4} ${H - b.tall * 0.6} ${b.x + b.sway} ${H - b.tall}`}
            stroke={theme.base} strokeWidth={b.w} fill="none" strokeLinecap="round" opacity={0.98} />
        ))}
        <rect x={0} y={H - 40 * unit(W, H)} width={W} height={40 * unit(W, H)} fill={theme.base} />
      </svg>
    </AbsoluteFill>
  );
};

const Fonts: React.FC = () => (
  <style>{`
    @font-face { font-family: CapXBold; src: url(${staticFile("fonts/Poppins-ExtraBold.ttf")}); font-weight: 800; }
    @font-face { font-family: CapBold;  src: url(${staticFile("fonts/Poppins-Bold.ttf")}); font-weight: 700; }
    @font-face { font-family: NumAnton; src: url(${staticFile("fonts/Anton-Regular.ttf")}); font-weight: 400; }
  `}</style>
);

const Captions: React.FC = () => {
  const { theme, L } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const card = CARDS.find((c) => sec >= c.s && sec <= c.s + c.d);
  if (!card) return null;
  const local = sec - card.s;
  const fadeOut = interpolate(local, [card.d - 0.18, card.d], [1, 0], { extrapolateRight: "clamp" });
  let wi = 0;
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, top: L.type.captionTop, opacity: fadeOut,
      display: "flex", flexDirection: "column", alignItems: "center", padding: `0 ${L.type.captionPad}px`,
    }}>
      <div style={{
        position: "absolute", top: "50%", left: "50%", width: 980 * unit(W, H), height: 380 * unit(W, H),
        transform: "translate(-50%,-50%)", filter: `blur(${L.dof.glowBlur}px)`,
        background: "radial-gradient(ellipse at 50% 50%, rgba(8,5,3,0.88) 0%, rgba(8,5,3,0.66) 46%, rgba(8,5,3,0) 74%)",
      }} />
      {card.lines.map((line, li) => (
        <div key={li} style={{ position: "relative", textAlign: "center", lineHeight: 1.16 }}>
          {line.map(([word, kind], k) => {
            const i = wi++;
            const delay = i * L.type.wordStagger;
            const a = Math.max(0, local - delay);
            const sp = spring({ frame: a * fps, fps, config: L.spring.word });
            const color = kind === "h" ? theme.hero : kind === "r" ? theme.red : theme.cream;
            const size = kind === "h" ? L.type.heroSize : L.type.captionSize;
            return (
              <span key={k} style={{
                display: "inline-block", whiteSpace: "pre", fontFamily: "CapXBold",
                fontSize: size, fontWeight: 800, letterSpacing: "-0.012em", color,
                opacity: local - delay <= 0 ? 0 : 1,
                transform: `translateY(${interpolate(sp, [0, 1], [22, 0])}px) scale(${interpolate(sp, [0, 1], [0.94, 1])})`,
                textShadow: "0 10px 30px rgba(0,0,0,0.65), 0 2px 0 rgba(20,12,6,0.9)",
              }}>
                {word}{k < line.length - 1 ? " " : ""}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Cabin: React.FC = () => {
  const { theme, L } = useLook();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const p = inflateAt(sec);
  const rx = 300 + 26 * p, ry = 210 + 24 * p, n = 3.15 + 0.4 * p;
  const wall = 27;

  // camera: slow push with a drift, plus a breathing idle
  const camScale = interpolate(sec, [0, 28], [L.camera.pushFrom, L.camera.pushTo], { easing: Easing.bezier(...(L.ease.camera as [number, number, number, number])) });
  const camY = Math.sin(sec * L.camera.driftHz) * L.camera.driftAmp;
  const tilt = interpolate(sec, [0, 28], [-0.7, 0.5]);

  // parallax for the haze
  const hazeX = Math.sin(sec * 0.22) * 26;
  const hazeY = Math.cos(sec * 0.18) * 14;

  // counter: one tick per completed cycle
  const cycled = CYCLES.filter(([a, b]) => sec > a + (b - a) * 0.45).length;
  // after the last cycle the count races: the point of the line is thousands of cycles
  const race = sec > 13.6
    ? Math.min(2994, Math.round(Math.pow(sec - 13.6, 2.2) * 203))
      + Math.round(Math.min(24, Math.max(0, sec - 17.2) * 2))
    : 0;
  const ticks = cycled + race;
  const lastTick = CYCLES.filter(([a, b]) => sec > a + (b - a) * 0.45).slice(-1)[0];
  const tickFrame = lastTick ? frame - Math.round((lastTick[0] + (lastTick[1] - lastTick[0]) * 0.45) * fps) : 999;
  const racePop = sec > 13.6 ? 0.55 + 0.45 * Math.abs(Math.sin(sec * 9)) : 0;
  const tickPop = Math.max(spring({ frame: tickFrame, fps, config: L.spring.counter }), racePop);

  const arrows = Array.from({ length: 14 }, (_, i) => {
    const t = (i / 14) * Math.PI * 2 + 0.12;
    const c = Math.cos(t), s = Math.sin(t);
    const ux = Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    const uy = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    const bx = ux * (rx + 4), by = uy * (ry + 4);
    const len = 20 + 62 * p;
    return { bx, by, ux, uy, len };
  });


  // ---- fuselage barrel section, seen straight on: one projection only ----
  const R0 = 300;
  const RS = R0;                            // the unpressurised circle: the fixed reference
  const R = R0 * (1 + 0.075 * p);           // live skin radius under pressure
  const disp = (R - RS) / (R0 * 0.075);     // 0 at rest, 1 at peak


  const SEATS = [0, 1, 2, 3].flatMap((r) => {
    const s = 1 - r * 0.185;
    const y = R * 0.60 - r * R * 0.255;
    return [-0.62, -0.44, -0.26, 0.26, 0.44, 0.62].map((x) => ({
      x: x * R * s, y, w: 82 * s, h: 118 * s, o: 1 - r * 0.13,
    }));
  });

  const ROWS = [0, 1, 2].map((r) => ({ s: 1 - r * 0.20, y: R * 0.60 - r * R * 0.255, h: 118 * (1 - r * 0.20) }));
  const MEAS = Array.from({ length: 8 }, (_, i) => {
    const t = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return { ux: Math.cos(t), uy: Math.sin(t) };
  });

  const STRINGERS = Array.from({ length: 48 }, (_, i) => {
    const t = (i / 48) * Math.PI * 2;
    return { x: Math.cos(t) * (R - 22), y: Math.sin(t) * (R - 22) };
  });

  const intro = spring({ frame, fps, config: L.spring.intro });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.base, overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("beat.wav")} />

      {/* ---- layer 1: background mesh, two lights, warm over cool ---- */}
      <AbsoluteFill style={{
        background: `
          radial-gradient(60% 42% at ${L.light.keyX}% ${L.light.keyY}%, ${rgba(theme.hero, L.light.keyWarm)} 0%, ${rgba(theme.hero, 0)} 62%),
          radial-gradient(70% 50% at ${L.light.fillX}% ${L.light.fillY}%, ${rgba(theme.cool, L.light.fillCool)} 0%, ${rgba(theme.cool, 0)} 68%),
          radial-gradient(120% 90% at 50% 46%, #1d140d 0%, #140e09 46%, #0a0705 100%)`,
      }} />

      {/* ---- layer 2: haze, far, blurred, parallax ---- */}
      <AbsoluteFill style={{ filter: `blur(${L.dof.hazeBlur}px)`, opacity: L.dof.hazeOpacity, transform: `translate(${hazeX}px, ${hazeY}px)` }}>
        <div style={{ position: "absolute", left: 60 * unit(W, H), top: 260 * unit(W, H), width: 760 * unit(W, H), height: 300 * unit(W, H), borderRadius: "50%", background: rgba(theme.hero, 0.10) }} />
        <div style={{ position: "absolute", left: 240, top: 560, width: 620, height: 240, borderRadius: "50%", background: rgba(theme.cool, 0.30) }} />
        <div style={{ position: "absolute", left: -40 * unit(W, H), top: 900 * unit(W, H), width: 900 * unit(W, H), height: 380 * unit(W, H), borderRadius: "50%", background: rgba(theme.hero, 0.07) }} />
      </AbsoluteFill>

      <Staging phase="sky" />
      <Staging phase="ground" />

      {/* ---- layer 3: the cabin, all vector, deforming ---- */}
      <AbsoluteFill style={{ transform: `translateY(${camY}px) scale(${camScale})`, transformOrigin: "50% 42%" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="skinG" cx={L.light.skinGrad.cx} cy={L.light.skinGrad.cy} r={L.light.skinGrad.r}>
              <stop offset="0%" stopColor={theme.skin.hi} />
              <stop offset="34%" stopColor={theme.skin.mid} />
              <stop offset="72%" stopColor={theme.skin.lo} />
              <stop offset="100%" stopColor={theme.skin.edge} />
            </radialGradient>
            <radialGradient id="cabinG" cx="38%" cy="22%" r="90%">
              <stop offset="0%" stopColor={theme.skin.hi} />
              <stop offset="46%" stopColor={theme.skin.mid} />
              <stop offset="100%" stopColor={theme.skin.lo} />
            </radialGradient>
            <linearGradient id="rimG" x1="0" y1="0" x2="0.35" y2="1">
              <stop offset="0%" stopColor="rgba(255,244,220,0.95)" />
              <stop offset="42%" stopColor="rgba(255,238,205,0.10)" />
              <stop offset="100%" stopColor="rgba(20,12,6,0.55)" />
            </linearGradient>
            <linearGradient id="glassG" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#2C3E44" />
              <stop offset="52%" stopColor="#152A31" />
              <stop offset="100%" stopColor="#0C1A1F" />
            </linearGradient>
            <radialGradient id="glassSpec" cx="34%" cy="26%" r="52%">
              <stop offset="0%" stopColor="rgba(255,241,214,0.55)" />
              <stop offset="100%" stopColor="rgba(255,241,214,0)" />
            </radialGradient>
            <linearGradient id="seatG" x1="0" y1="0" x2="0.2" y2="1">
              <stop offset="0%" stopColor="#C4573A" />
              <stop offset="60%" stopColor="#A63F27" />
              <stop offset="100%" stopColor="#7C2C1A" />
            </linearGradient>
            <filter id="softShadow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="26" />
            </filter>
            <filter id="arrowGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="7" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <linearGradient id="coldSpec" x1="0" y1="0" x2="0.2" y2="1">
              <stop offset="0%" stopColor={rgba((theme as any).metalHi ?? theme.cream, L.hull.coldSpec)} />
              <stop offset="38%" stopColor={rgba((theme as any).spec ?? theme.cream, 0)} />
              <stop offset="100%" stopColor={rgba((theme as any).metalLo ?? theme.skin.edge, 0)} />
            </linearGradient>
            <radialGradient id="bounceG" cx="24%" cy="92%" r="62%">
              <stop offset="0%" stopColor={rgba((theme as any).bounce ?? theme.hero, L.hull.bounce)} />
              <stop offset="60%" stopColor={rgba((theme as any).bounce ?? theme.hero, L.hull.bounce * 0.25)} />
              <stop offset="100%" stopColor={rgba((theme as any).bounce ?? theme.hero, 0)} />
            </radialGradient>
            <linearGradient id="rimMetal" x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0%" stopColor={rgba((theme as any).metalHi ?? theme.cream, 0.95)} />
              <stop offset="46%" stopColor={rgba((theme as any).spec ?? theme.cream, 0.10)} />
              <stop offset="100%" stopColor="rgba(12,16,20,0.55)" />
            </linearGradient>
            <linearGradient id="tubeG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.skin.hi} />
              <stop offset="26%" stopColor={theme.skin.mid} />
              <stop offset="66%" stopColor={theme.skin.lo} />
              <stop offset="100%" stopColor={theme.skin.edge} />
            </linearGradient>
            <radialGradient id="farG" cx="46%" cy="40%" r="74%">
              <stop offset="0%" stopColor={theme.skin.lo} />
              <stop offset="64%" stopColor={rgba(theme.skin.edge, 0.92)} />
              <stop offset="100%" stopColor={theme.skin.edge} />
            </radialGradient>
            <radialGradient id="innerG" cx="50%" cy="34%" r="78%">
              <stop offset="0%" stopColor="#2A3138" />
              <stop offset="55%" stopColor="#191F25" />
              <stop offset="100%" stopColor="#0B0E12" />
            </radialGradient>
            <linearGradient id="doorG" x1="0" y1="0" x2="0.2" y2="1">
              <stop offset="0%" stopColor={theme.skin.mid} />
              <stop offset="100%" stopColor={theme.skin.lo} />
            </linearGradient>
            <clipPath id="cabinClip">
              <circle cx={0} cy={0} r={R - 22} />
            </clipPath>
            <filter id="groundBlur" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="34" />
            </filter>
            <filter id="innerShade" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>

          <g transform={`translate(${CX} ${CY + 40}) rotate(${tilt})`} opacity={intro}>
            {/* contact shadow on the ground */}
            <ellipse cx={0} cy={R0 + 190} rx={R0 * 1.18} ry={54} fill="rgba(4,6,9,0.78)" filter="url(#softShadow)" />


            {/* pressure rings: one per cycle */}
            {PULSES.map((peak, i) => {
              const k = (sec - peak) / 0.95;
              if (k < 0 || k > 1) return null;
              return <circle key={`ring${i}`} cx={0} cy={0} r={R0 + 60 + 250 * k} fill="none"
                stroke={theme.hero} strokeWidth={3} opacity={0.22 * (1 - k)} />;
            })}

            {/* ---- the cut face: we look straight into the barrel ---- */}
            <circle cx={0} cy={0} r={R} fill="url(#innerG)" />

            {/* everything inside the cabin is clipped to the skin, so nothing breaks the silhouette */}
            <g clipPath="url(#cabinClip)">
              {/* side walls: the cabin is a box inside a circle, not a tunnel */}
              {[-1, 1].map((sd, i) => (
                <path key={`wall${i}`}
                  d={`M${sd * R * 0.99} ${-R * 0.60} L${sd * R * 0.46} ${-R * 0.34} L${sd * R * 0.46} ${R * 0.30} L${sd * R * 0.86} ${R * 0.78} Z`}
                  fill={rgba((theme as any).metalLo ?? theme.skin.lo, 0.20)} stroke={rgba(theme.base, 0.45)} strokeWidth={2} />
              ))}

              {/* the back wall, with panel seams and the door set into it */}
              <circle cx={0} cy={-R * 0.02} r={R * 0.47} fill={rgba(theme.base, 0.55)}
                stroke={rgba((theme as any).metalLo ?? theme.skin.lo, 0.35)} strokeWidth={3} />
              <line x1={-R * 0.47} y1={-R * 0.02} x2={R * 0.47} y2={-R * 0.02}
                stroke={rgba((theme as any).metalLo ?? theme.skin.lo, 0.22)} strokeWidth={2} />
              <line x1={-R * 0.30} y1={-R * 0.47} x2={-R * 0.30} y2={R * 0.43}
                stroke={rgba((theme as any).metalLo ?? theme.skin.lo, 0.18)} strokeWidth={2} />

              {/* the far door: a door's proportions, in the wall, with window, handle and frame */}
              <g>
                <rect x={-R * 0.145} y={-R * 0.44} width={R * 0.29} height={R * 0.52} rx={R * 0.02}
                  fill={rgba((theme as any).metalLo ?? theme.skin.lo, 0.55)}
                  stroke={rgba(theme.base, 0.75)} strokeWidth={3} />
                <rect x={-R * 0.115} y={-R * 0.415} width={R * 0.23} height={R * 0.47} rx={R * 0.015}
                  fill="none" stroke={rgba(theme.base, 0.45)} strokeWidth={2} />
                <ellipse cx={0} cy={-R * 0.33} rx={R * 0.045} ry={R * 0.055}
                  fill={rgba((theme as any).moon3 ?? theme.cream, 0.55)} stroke={rgba(theme.base, 0.7)} strokeWidth={2.5} />
                <rect x={R * 0.055} y={-R * 0.12} width={R * 0.028} height={R * 0.14} rx={R * 0.014}
                  fill={rgba((theme as any).metalHi ?? theme.cream, 0.55)} />
              </g>

              {/* overhead bins along the crown, converging to the back wall */}
              {[-1, 1].map((sd, i) => (
                <path key={`bin${i}`}
                  d={`M${sd * R * 0.78} ${-R * 0.52} Q${sd * R * 0.40} ${-R * 0.90} 0 ${-R * 0.70} L0 ${-R * 0.46} Q${sd * R * 0.34} ${-R * 0.60} ${sd * R * 0.70} ${-R * 0.28} Z`}
                  fill={rgba((theme as any).metalLo ?? theme.skin.lo, 0.55)}
                  stroke={rgba(theme.base, 0.55)} strokeWidth={2.5} />
              ))}

              {/* cabin windows: inset, each with the skin's thickness showing around it */}
              {[0.92, 0.74, 0.58].flatMap((k, i) =>
                [-1, 1].map((sd, s) => {
                  const cx = sd * R * k * 0.66, cy = -R * k * 0.06;
                  const w = R * k * 0.13, h = R * k * 0.17;
                  return (
                    <g key={`iw${i}${s}`}>
                      <rect x={cx - w / 2 - 5} y={cy - h / 2 - 5} width={w + 10} height={h + 10} rx={w * 0.34}
                        fill={rgba((theme as any).metalHi ?? theme.cream, 0.30)} stroke={rgba(theme.base, 0.5)} strokeWidth={2} />
                      <ellipse cx={cx} cy={cy} rx={w / 2} ry={h / 2}
                        fill={rgba((theme as any).moon3 ?? theme.cream, 0.8 - i * 0.16)} stroke={rgba(theme.base, 0.6)} strokeWidth={2} />
                    </g>
                  );
                })
              )}

              {/* floor plane, with an aisle runner down the middle */}
              <path d={`M${-R * 0.46} ${R * 0.30} L${R * 0.46} ${R * 0.30} L${R * 0.80} ${R * 0.98} L${-R * 0.80} ${R * 0.98} Z`}
                fill={rgba((theme as any).metalLo ?? theme.skin.lo, 0.26)} />
              <path d={`M${-R * 0.13} ${R * 0.30} L${R * 0.13} ${R * 0.30} L${R * 0.20} ${R * 0.98} L${-R * 0.20} ${R * 0.98} Z`}
                fill={rgba(theme.hero, 0.10)} />
              <line x1={-R * 0.46} y1={R * 0.30} x2={R * 0.46} y2={R * 0.30}
                stroke={rgba(theme.base, 0.5)} strokeWidth={3} />

              {/* contact shadows under each row, then the seats standing on bases */}
              {ROWS.map((row, i) => (
                <ellipse key={`sh${i}`} cx={0} cy={row.y + row.h * 0.86} rx={R * 0.66 * row.s} ry={row.h * 0.16}
                  fill="rgba(3,4,6,0.55)" filter="url(#innerShade)" />
              ))}
              {SEATS.map((s, i) => (
                <g key={`s${i}`} opacity={s.o}>
                  <rect x={s.x - s.w * 0.30} y={s.y + s.h * 0.66} width={s.w * 0.60} height={s.h * 0.20} rx={2}
                    fill={rgba(theme.base, 0.85)} />
                  <rect x={s.x - s.w / 2} y={s.y - s.h * 0.10} width={s.w} height={s.h * 0.70} rx={s.w * 0.20}
                    fill={theme.red} stroke={rgba(theme.base, 0.6)} strokeWidth={2} />
                  <rect x={s.x - s.w * 0.34} y={s.y - s.h * 0.26} width={s.w * 0.68} height={s.h * 0.26} rx={s.w * 0.16}
                    fill={rgba(theme.cream, 0.88)} />
                  <rect x={s.x - s.w / 2} y={s.y + s.h * 0.56} width={s.w} height={s.h * 0.22} rx={s.w * 0.16}
                    fill={rgba(theme.red, 0.95)} stroke={rgba(theme.base, 0.5)} strokeWidth={2} />
                </g>
              ))}
            </g>

            {/* the cut edge: one quiet line, skin thickness only */}
            <circle cx={0} cy={0} r={R - 7} fill="none" stroke={theme.skin.edge} strokeWidth={14} opacity={0.97} />
            <circle cx={0} cy={0} r={R - 1} fill="none" stroke={rgba((theme as any).metalLo ?? theme.skin.lo, 0.75)} strokeWidth={3} />

            {/* the unpressurised reference, and the gap the pressure opens up */}
            {L.hull.staticRing ? (
              <>
                <path d={`M${-RS} 0 a${RS} ${RS} 0 1 0 ${RS * 2} 0 a${RS} ${RS} 0 1 0 ${-RS * 2} 0 M${-R} 0 a${R} ${R} 0 1 1 ${R * 2} 0 a${R} ${R} 0 1 1 ${-R * 2} 0`}
                  fill={rgba(theme.hero, 0.20 * disp)} fillRule="evenodd" />
                <circle cx={0} cy={0} r={RS} fill="none" stroke={rgba(theme.cream, 0.92)} strokeWidth={3}
                  strokeDasharray="9 11" strokeDashoffset={-sec * 7} />
                {/* the live skin edge, dashed the same way: this was here, it moved to there */}
                <circle cx={0} cy={0} r={R - 4} fill="none" stroke={rgba(theme.cream, 0.88)} strokeWidth={3}
                  strokeDasharray="9 11" strokeDashoffset={-sec * 7} />
                {/* measurement ticks spanning the gap: no heads, no glow */}
                {disp > 0.02 ? MEAS.map((m, i) => (
                  <line key={`m${i}`} x1={m.ux * RS} y1={m.uy * RS} x2={m.ux * R} y2={m.uy * R}
                    stroke={rgba(theme.cream, 0.85)} strokeWidth={3} strokeLinecap="round" />
                )) : null}
              </>
            ) : null}
          </g>
        </svg>
      </AbsoluteFill>

      <Staging phase="band" />

      {/* ---- layer 5: grade, warm to cool, then vignette ---- */}
      <AbsoluteFill style={{
        background: `linear-gradient(160deg, ${rgba(theme.hero, L.light.gradeWarm)} 0%, ${rgba(theme.hero, 0)} 38%, ${rgba(theme.cool, L.light.gradeCool)} 100%)`,
        mixBlendMode: "soft-light",
      }} />
      <AbsoluteFill style={{
        background: `radial-gradient(72% 56% at 46% 42%, rgba(0,0,0,0) ${L.vignette.inner}%, rgba(6,4,3,${L.vignette.mid}) 78%, rgba(6,4,3,${L.vignette.edge}) 100%)`,
      }} />

      {/* ---- layer 6: procedural grain ---- */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: L.grain.opacity }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency={L.grain.freq} numOctaves={L.grain.octaves} seed={frame % L.grain.seedMod} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>

      {/* ---- layer 4: counter ---- */}
      <div style={{ position: "absolute", right: (L.type as any).counterRight ?? 64, top: (L.type as any).counterTop ?? 96, textAlign: "right", opacity: interpolate(sec, [0.4, 0.9], [0, 1], { extrapolateRight: "clamp" }) }}>
        <div style={{
          fontFamily: L.type.num, fontSize: L.type.counterSize, lineHeight: 1, color: "#FFF6E4",
          transform: `scale(${1 + 0.18 * (1 - tickPop)})`, transformOrigin: "100% 60%",
          textShadow: `0 0 30px rgba(232,163,61,${0.28 + 0.5 * tickPop}), 0 10px 26px rgba(0,0,0,0.75)`,
        }}>{ticks.toLocaleString("en-US")}</div>
        <div style={{ fontFamily: L.type.cap, fontSize: L.type.counterLabelSize, letterSpacing: 12, color: "rgba(232,163,61,0.75)", marginTop: 10 }}>CYCLES</div>
      </div>

      <Captions />
    </AbsoluteFill>
  );
};
