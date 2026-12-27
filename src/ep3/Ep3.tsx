import React from "react";
import { AbsoluteFill, Audio, useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import { useLook } from "../theme";
import { BEATS3, END3 } from "./beats3";
import { Band, Captions, Counter, DiagramGround, Fonts, Grade, Ground, Sky, VALUES, ValueLayer, useCanvas, rgba } from "../ep1/kit";
import { Corners, CycleStrip, Cycling, DateCard, Gauge, Grain, Rig } from "./Frames3";

/* ---------- minute 3 ----------
   Same shell as minutes 1 and 2: the night, the two lights, the ground, the band, the grade
   and the caption engine are shared, so the three minutes are one film. What is new here is
   the set of frames the third minute needs: the test rig, the gauge that goes past its rule,
   the fatigue section, the cycle strip, the metal grain and the date that closes it. */

const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const Ep3: React.FC = () => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const sec = useSec();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const idx = Math.max(0, BEATS3.findIndex((b, i) => sec >= b.s && sec <= b.e) >= 0
    ? BEATS3.findIndex((b) => sec >= b.s && sec <= b.e)
    : BEATS3.reduce((acc, b, i) => (sec >= b.s ? i : acc), 0));
  const beat = BEATS3[idx];
  const local = sec - beat.s;

  const drift = Math.sin(sec * 0.24) * 5;
  const wide = W > H;
  const capOff = L.captions === false;
  const heroCy = (L as any).layout?.heroCy ?? 0.40;

  const v = VALUES[beat.pattern] ?? VALUES.P1;

  const scene = (() => {
    switch (beat.scene) {
      case "rigtest":
        return <><Rig start={beat.s} mode="test" /><Gauge start={beat.s} mode="test" /></>;
      case "rule":
        return <Gauge start={beat.s} mode="rule" />;
      case "over":
        return <Gauge start={beat.s} mode="over" />;
      case "rigout":
        return <Rig start={beat.s} mode="out" />;
      case "stamp":
        return <Rig start={beat.s} mode="stamp" />;
      case "seat":
        return <Rig start={beat.s} mode="seat" />;
      case "cycling":
        return <Cycling start={beat.s} crack={false} />;
      case "crack":
        return <Cycling start={beat.s} crack />;
      case "strip":
        return <CycleStrip start={beat.s} drain={false} />;
      case "drain":
        return <CycleStrip start={beat.s} drain />;
      case "grain":
        return <Grain start={beat.s} worked={false} />;
      case "worked":
        return <Grain start={beat.s} worked />;
      case "corners":
        return <Corners start={beat.s} />;
      case "production":
        return <Rig start={beat.s} mode="production" />;
      case "pair":
        return <Rig start={beat.s} mode="pair" />;
      case "date":
        return <DateCard start={beat.s} />;
      default:
        return null;
    }
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: v.base, overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("ep3_min.flac")} />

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

      {beat.counter !== undefined ? (
        /* the wide section is taller than the portrait one, so the counter takes the frame's
           top right corner in the wide cut instead of the card's portrait corner */
        <Counter value={beat.counter} label="CYCLES" pop={beat.s + 2.62} show={beat.s + 2.45}
          pos={wide ? { top: H * 0.045, right: W * 0.04 } : undefined} />
      ) : null}

      {L.captions !== false && sec >= beat.s - 0.02 && sec <= beat.e ? <Captions beat={beat} /> : null}
    </AbsoluteFill>
  );
};

export const EP3_END = END3;
