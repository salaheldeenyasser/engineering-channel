import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useLook } from "../theme";
import { BEATS, beatAt } from "./beats";
import { Band, Captions, Counter, DiagramGround, Fonts, Grade, Ground, Label, Num, SheetDefs, Sky, VALUES, ValueLayer, W, H, rgba } from "./kit";
import { Section } from "./Section";
import { DetailWindow, DetailRivet, DetailSquare } from "./Detail";
import { SideScale, SideTwo } from "./Side";
import { DiagCalendar, DiagCorner, DiagGauge, DiagMountain, DiagOutline, DiagStrip } from "./Diagram";

const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/* ---------- P5 title card ---------- */
const Title1954: React.FC<{ start: number }> = ({ start }) => {
  const { theme, L } = useLook();
  const sec = useSec();
  const { fps } = useVideoConfig();
  const local = sec - start;
  const settle = spring({ frame: local * fps, fps, config: L.spring.intro });
  const rule = interpolate(local, [0.5, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const place = interpolate(local, [0.15, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const route = interpolate(local, [0.6, 2.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const horizon = 1118;
  const rx0 = 172, ry0 = horizon - 32, rx1 = 438, ry1 = 690;
  const rl = Math.hypot(rx1 - rx0, ry1 - ry0);
  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="t1954ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(96,112,124,0.16)" />
            <stop offset="40%" stopColor="rgba(30,40,48,0.42)" />
            <stop offset="100%" stopColor="rgba(6,9,12,0.85)" />
          </linearGradient>
          <linearGradient id="t1954glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(180,196,208,0)" />
            <stop offset="100%" stopColor="rgba(180,196,208,0.13)" />
          </linearGradient>
        </defs>
        {/* the ground plane: a low horizon with the air above it */}
        <g opacity={place}>
          <rect x={0} y={horizon - 300} width={W} height={300} fill="url(#t1954glow)" />
          <rect x={0} y={horizon} width={W} height={H - horizon} fill="url(#t1954ground)" />
          <line x1={0} y1={horizon} x2={W} y2={horizon} stroke={rgba(theme.cream, 0.26)} strokeWidth={2} />
          <line x1={0} y1={horizon + 2} x2={W} y2={horizon + 2} stroke={rgba("#000000", 0.35)} strokeWidth={6} />
          {/* faint parallel ground lines, so it reads as a plane and not a band */}
          {[70, 158, 262, 388, 540].map((d, i) => (
            <line key={i} x1={0} y1={horizon + d} x2={W} y2={horizon + d}
              stroke={rgba(theme.cream, 0.055 - i * 0.008)} strokeWidth={2} />
          ))}
          {/* reeds on the far edge, sparse, to give the ground scale */}
          {[54, 96, 141, 402, 448, 497, 690, 736, 905, 951, 1002].map((x, i) => (
            <line key={x} x1={x} y1={horizon + 1} x2={x + (i % 3 - 1) * 3} y2={horizon - 22 - (i % 4) * 9}
              stroke={rgba(theme.cream, 0.13)} strokeWidth={2} />
          ))}
        </g>
        {/* the route: a faint line leaving the ground at Rome */}
        <g opacity={place}>
          <line x1={rx0} y1={ry0} x2={rx0 + (rx1 - rx0) * route} y2={ry0 + (ry1 - ry0) * route}
            stroke={rgba(theme.hero, 0.5)} strokeWidth={3.5} strokeDasharray="10 12" strokeLinecap="round" />
          <circle cx={rx0} cy={ry0} r={9} fill="none" stroke={rgba(theme.hero, 0.7)} strokeWidth={3} />
          <circle cx={rx0} cy={ry0} r={3.5} fill={rgba(theme.cream, 0.8)} />
        </g>
      </svg>
      <div style={{
        position: "absolute", left: 540 - 190 * rule, top: 880, width: 380 * rule, height: 4,
        background: rgba(theme.hero, 0.9),
      }} />
      <Label x={0} y={930} size={44} opacity={0.95 * rule} align="center">ROME</Label>
    </>
  );
};

/* ---------- P2: the held breath ---------- */
const HoldWide: React.FC<{ start: number }> = () => {
  const sec = useSec();
  return (
    <>
      <div style={{
        position: "absolute", left: 0, right: 0, top: 900, height: 300,
        background: "radial-gradient(ellipse at 50% 50%, rgba(12,18,24,0.55) 0%, rgba(12,18,24,0) 70%)",
      }} />
    </>
  );
};

export const Ep1: React.FC = () => {
  const { theme, L } = useLook();
  const sec = useSec();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const idx = Math.max(0, BEATS.findIndex((b, i) => sec >= b.s && sec <= b.e) >= 0
    ? BEATS.findIndex((b) => sec >= b.s && sec <= b.e)
    : BEATS.reduce((acc, b, i) => (sec >= b.s ? i : acc), 0));
  const beat = BEATS[idx];
  const local = sec - beat.s;
  const dur = beat.e - beat.s;

  // camera drift for the whole minute, so no frame is dead still
  const drift = Math.sin(sec * 0.24) * 5;

  const p12 = interpolate(local, [0.5, 3.4], [0.04, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const p15 = 0.92;
  const valve12 = interpolate(local, [0.2, 1.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
  const gap12 = interpolate(local, [1.9, 2.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const arrows15 = interpolate(local, [0.15, 1.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.2, 1) });
  const pull15 = interpolate(local, [0, 3.1], [1.06, 0.94], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });

  const v = VALUES[beat.pattern] ?? VALUES.P1;
  const wide = beat.pattern === "P2" || beat.pattern === "P6";

  const scene = (() => {
    switch (beat.scene) {
      case "window":
        return <DetailWindow start={beat.s} />;
      case "outline":
        return <DiagOutline start={beat.s} />;
      case "scale":
        return <SideScale start={beat.s} />;
      case "hold":
        return <HoldWide start={beat.s} />;
      case "year":
        return <Title1954 start={beat.s} />;
      case "two":
        return <SideTwo start={beat.s} />;
      case "calendar":
        return <DiagCalendar start={beat.s} />;
      case "rivet":
        return <DetailRivet start={beat.s} />;
      case "corner":
        return <DiagCorner start={beat.s} />;
      case "gauge":
        return <DiagGauge start={beat.s} />;
      case "strip":
        return <DiagStrip start={beat.s} stageNum={false} />;
      case "thin":
        return <DiagStrip start={beat.s} thin stageNum={false} />;
      case "inflate":
        return (
          <>
            <Section p={p12} valve={valve12} gap={gap12} airTint={0.22 * valve12} cx={540} cy={770} scale={1.52} />
          </>
        );
      case "mountain":
        return (
          <>
            <DiagMountain start={beat.s} />
            <Section p={0.35} cx={450} cy={788} scale={0.66} gap={0.9} />
          </>
        );
      case "square":
        return <DetailSquare start={beat.s} />;
      case "spread":
        return (
          <>
            <Section p={p15} arrows={0} gap={0.9} airTint={0.20} cx={540} cy={720} scale={pull15 * 1.5} />
            <div style={{ position: "absolute", left: 60, top: 120, opacity: Math.min(1, arrows15 * 1.3) }}>
              <Num size={96} glow={0.45}>8.25</Num>
              <Label x={6} y={108} size={34} opacity={0.9}>PSI</Label>
            </div>
          </>
        );
      default:
        return null;
    }
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: v.base, overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("ep1_min.wav")} />

      {/* layer 1: the night, two lights, warm over cool */}
      <AbsoluteFill style={{
        background: `
          radial-gradient(60% 42% at ${L.light.keyX}% ${L.light.keyY}%, ${rgba(theme.hero, L.light.keyWarm)} 0%, ${rgba(theme.hero, 0)} 62%),
          radial-gradient(70% 50% at ${L.light.fillX}% ${L.light.fillY}%, ${rgba(theme.cool, L.light.fillCool)} 0%, ${rgba(theme.cool, 0)} 68%),
          radial-gradient(120% 90% at 50% 46%, ${v.base} 0%, ${v.mid} 46%, ${v.deep} 100%)`,
      }} />

      <AbsoluteFill style={{ transform: `translateX(${drift}px)` }}>
        {wide ? <Sky moon={beat.pattern === "P2"} /> : null}
        {wide ? <Ground /> : null}
      </AbsoluteFill>

      <AbsoluteFill style={{ transform: `translateX(${-drift}px)` }}>
        {beat.pattern === "P3" ? <DiagramGround /> : null}
        {scene}
      </AbsoluteFill>

      <ValueLayer pattern={beat.pattern} />
      <Band blades={wide} />
      <Grade />

      {beat.counter !== undefined ? (
        <Counter value={beat.counter} label={beat.counter === 1 ? "CYCLE" : "CYCLES"} pop={beat.s + 2.62} show={beat.s + 2.45} />
      ) : null}

      {beat && sec >= beat.s - 0.02 && sec <= beat.e ? <Captions beat={beat} /> : null}
    </AbsoluteFill>
  );
};
