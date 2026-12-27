import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { BEATS2, END2 } from "./beats2";
import { Band, Captions, Counter, DiagramGround, Fonts, Grade, Ground, Label, Num, NumUnit, SheetDefs, Sky, VALUES, ValueLayer, useCanvas, rgba } from "../ep1/kit";
import { Section } from "../ep1/Section";
import { capP, unit } from "../ep1/geom";
import { Altitudes, FirstJet, GlassGrows, Radius, Route, Softer, StressCorner, Trade, WindowRow, YearsStrip } from "./Frames2";

/* ---------- minute 2 ----------
   Same shell as minute 1: the night, the two lights, the ground, the band, the grade and
   the caption engine are shared, so the two minutes are one film. What is new here is the
   set of frames the second minute needs. Every scene is a pure component of (local time,
   canvas) and takes its sizes from geom.ts, so the portrait cut is the same drawing. */

const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/* ---------- beat 16: the tally strip ---------- */
/* A running total laid on the ground plane: a rule with a hundred ticks, a gold bar that
   fills from the left, and the count riding above it. The bar is the accumulation the
   caption asks for, so nothing else in the frame moves. */
const Tally: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const sec = useSec();
  const local = sec - start;
  const { fps } = useVideoConfig();
  const U = unit(W, H);

  const fill = interpolate(local, [0.1, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
  const count = Math.round(interpolate(fill, [0, 1], [0, 2400]) / 10) * 10;
  const inS = spring({ frame: local * fps, fps, config: { damping: 16, mass: 0.7, stiffness: 140 } });

  const wide = W > H;
  const x0 = wide ? W * 0.14 : W * 0.10, x1 = wide ? W * 0.86 : W * 0.90;
  const y = H * 0.44;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <SheetDefs />
      {/* the rule */}
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={rgba(theme.cream, 0.35)} strokeWidth={3} />
      {/* a hundred ticks, every tenth one long: the tally is countable at phone size */}
      {Array.from({ length: 101 }, (_, i) => {
        const x = x0 + ((x1 - x0) * i) / 100;
        const big = i % 10 === 0;
        return <line key={i} x1={x} y1={y} x2={x} y2={y + (big ? 34 : 18) * U} stroke={rgba(theme.cream, big ? 0.5 : 0.22)} strokeWidth={big ? 3 : 2} />;
      })}
      {/* the fill */}
      <rect x={x0} y={y - 26 * U} width={(x1 - x0) * fill} height={26 * U} fill={rgba(theme.hero, 0.9)} opacity={inS} />
      {/* the count, riding the head of the bar */}
      <text x={x1} y={y - 46 * U} textAnchor="end" fontFamily="NumAnton" fontSize={capP(W, H, 76)}
        fill={rgba(theme.cream, 0.96)}>{count.toLocaleString("en-US")}</text>
    </svg>
  );
};

/* ---------- beats 17 to 21 and 23: the section, doing something ----------
   One component drives every P1 beat in this minute so the cabin cannot drift between
   beats: inflation, the measurement gap, the outward arrows, the valve and the counter
   are all parameters of the same drawing. */
const Cabin: React.FC<{ start: number; mode: "bigger" | "cycle" | "wave" | "membrane" | "four" | "race" }> = ({ start, mode }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const sec = useSec();
  const local = sec - start;
  const wide = W > H;
  const cy = H * (wide ? 0.50 : 0.44);
  const scale = wide ? 1.46 : 0.92;

  // one breath, reused by every mode
  const breath = (t0: number, dur: number) =>
    interpolate(local, [t0, t0 + dur * 0.45, t0 + dur], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });

  let p = 0, gap = 0, arrows = 0, valve = 0, airTint = 0;

  if (mode === "bigger") {
    p = interpolate(local, [0.2, 2.2], [0.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
    arrows = interpolate(local, [0.6, 2.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    airTint = 0.18;
  } else if (mode === "cycle") {
    p = breath(0.3, 2.6);
    gap = interpolate(local, [0.1, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  } else if (mode === "wave") {
    p = 0.55;
    gap = 1;
  } else if (mode === "membrane") {
    p = interpolate(local, [0.4, 1.6, 2.3], [0.4, 1, 0.72], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
    airTint = 0.10;
  } else if (mode === "four") {
    // four breaths, each shorter than the last, so the pace itself is the argument
    const t = local;
    const marks = [0.1, 0.95, 1.6, 2.15, 2.6];
    const i = Math.min(3, Math.max(0, marks.findIndex((m, k) => k < marks.length - 1 && t >= m && t < marks[k + 1])));
    const t0 = marks[i], dur = marks[i + 1] - marks[i];
    p = interpolate(t, [t0, t0 + dur * 0.5, t0 + dur], [0.1, 1, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  } else {
    // race: the cabin keeps breathing while the count runs away
    p = 0.35 + 0.3 * Math.sin(local * 5.2);
  }

  return (
    <>
      <Section p={p} gap={gap} arrows={arrows} valve={valve} airTint={airTint} cx={W / 2} cy={cy} scale={scale} />
      {mode === "wave" ? <WaveStrip start={start} /> : null}
      {mode === "race" ? <RaceCount start={start} /> : null}
    </>
  );
};

/* one cycle drawn as one wave, with one tick: the picture of one-to-one */
const WaveStrip: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const sec = useSec();
  const local = sec - start;
  const U = unit(W, H);
  const wide = W > H;
  const x0 = wide ? W * 0.18 : W * 0.10, x1 = wide ? W * 0.82 : W * 0.90;
  const y = H * (wide ? 0.78 : 0.72);
  const amp = H * 0.035;
  const draw = interpolate(local, [0.15, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.3, 1) });
  const pts: string[] = [];
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    if (k > draw) break;
    const x = x0 + (x1 - x0) * k;
    pts.push(`${x} ${y - Math.sin(k * Math.PI) * amp}`);
  }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={rgba(theme.cream, 0.25)} strokeWidth={2} />
      <polyline points={pts.join(" ")} fill="none" stroke={rgba(theme.hero, 0.95)} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      {/* the tick at the end of the one cycle */}
      <g opacity={draw > 0.98 ? 1 : 0}>
        <line x1={x1} y1={y - amp * 1.4} x2={x1} y2={y + amp * 1.4} stroke={rgba(theme.cream, 0.9)} strokeWidth={4} />
      </g>
    </svg>
  );
};

/* the count running away, because that is what "thousands of times" looks like */
const RaceCount: React.FC<{ start: number }> = ({ start }) => {
  const { W, H } = useCanvas();
  const { theme } = useLook();
  const sec = useSec();
  const local = sec - start;
  const wide = W > H;
  const k = interpolate(local, [0.2, 3.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.25, 1) });
  const n = Math.round(k * 3000);
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, top: H * (wide ? 0.06 : 0.10), textAlign: "center",
      fontFamily: "NumAnton", fontSize: capP(W, H, wide ? 92 : 108), color: rgba(theme.cream, 0.96),
      letterSpacing: "0.02em",
    }}>{n.toLocaleString("en-US")}</div>
  );
};

export const Ep2: React.FC = () => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const sec = useSec();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const idx = Math.max(0, BEATS2.findIndex((b, i) => sec >= b.s && sec <= b.e) >= 0
    ? BEATS2.findIndex((b) => sec >= b.s && sec <= b.e)
    : BEATS2.reduce((acc, b, i) => (sec >= b.s ? i : acc), 0));
  const beat = BEATS2[idx];
  const local = sec - beat.s;

  const drift = Math.sin(sec * 0.24) * 5;
  const wide = W > H;
  const capOff = L.captions === false;
  const heroCy = (L as any).layout?.heroCy ?? 0.40;

  const v = VALUES[beat.pattern] ?? VALUES.P1;

  const scene = (() => {
    switch (beat.scene) {
      case "tally":
        return <Tally start={beat.s} />;
      case "bigger":
      case "cycle":
      case "wave":
      case "membrane":
      case "four":
      case "race":
        return <Cabin start={beat.s} mode={beat.scene as any} />;
      case "years":
        return <YearsStrip start={beat.s} />;
      case "lower":
        return <Altitudes start={beat.s} />;
      case "softer":
        return <Softer start={beat.s} />;
      case "firstjet":
        return <FirstJet start={beat.s} />;
      case "route":
        return <Route start={beat.s} />;
      case "windows":
        return <WindowRow start={beat.s} />;
      case "grow":
        return <GlassGrows start={beat.s} />;
      case "radius":
        return <Radius start={beat.s} />;
      case "stress":
        return <StressCorner start={beat.s} />;
      case "trade":
        return <Trade start={beat.s} />;
      default:
        return null;
    }
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: v.base, overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("ep2_min.flac")} />

      <AbsoluteFill style={{
        background: `
          radial-gradient(60% 42% at ${L.light.keyX}% ${L.light.keyY}%, ${rgba(theme.hero, L.light.keyWarm)} 0%, ${rgba(theme.hero, 0)} 62%),
          radial-gradient(70% 50% at ${L.light.fillX}% ${L.light.fillY}%, ${rgba(theme.cool, L.light.fillCool)} 0%, ${rgba(theme.cool, 0)} 68%),
          radial-gradient(120% 90% at 50% 46%, ${v.base} 0%, ${v.mid} 46%, ${v.deep} 100%)`,
      }} />

      <AbsoluteFill style={{ transform: `translateX(${drift}px)` }}>
        {wide ? <Sky moon={false} dry={false} /> : null}
        {wide ? <Ground /> : null}
      </AbsoluteFill>

      <AbsoluteFill style={{
        transform: capOff
          ? `translateX(${-drift}px) translateY(${H * 0.07}px) scale(0.99)`
          : `translateX(${-drift}px)`,
        transformOrigin: "50% 50%",
      }}>
        {beat.pattern === "P3" ? <DiagramGround /> : null}
        {scene}
      </AbsoluteFill>

      <ValueLayer pattern={beat.pattern} />
      <Band blades={false} />
      <Grade />

      {/* the race beat draws its own count; the docked counter would print a second number
          on top of it, which is exactly what happened at 27 s */}
      {beat.counter !== undefined && beat.scene !== "race" ? (
        /* the wide section is taller than the portrait one, so the counter takes the frame's
           top right corner in the wide cut instead of the card's portrait corner */
        <Counter value={beat.counter} label={beat.counter === 1 ? "CYCLE" : "CYCLES"} pop={beat.s + 2.62} show={beat.s + 2.45}
          pos={wide ? { top: H * 0.045, right: W * 0.04 } : undefined} />
      ) : null}

      {L.captions !== false && sec >= beat.s - 0.02 && sec <= beat.e ? <Captions beat={beat} /> : null}
    </AbsoluteFill>
  );
};

export const EP2_END = END2;
