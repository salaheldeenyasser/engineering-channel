import React from "react";
import { AbsoluteFill, Audio, useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import { useLook } from "../theme";
import { BEATS8, END8 } from "./beats8";
import { Band, Captions, DiagramGround, Fonts, Grade, Ground, Sky, VALUES, ValueLayer, useCanvas, rgba } from "../ep1/kit";
import { Gauge } from "../ep3/Frames3";
import { Breath, Claim, Close, Cycles, Inherit, Lesson, Pair, Prove, Rule, Seventy, Square, Trade } from "./Frames8";

/* ---------- minute 8 ----------
   Same shell as minutes 1 to 3: the night, the two lights, the ground, the band, the grade
   and the caption engine are shared, so the eight minutes are one film. What is new here is
   the payoff's set of frames: the square and its stress, the three shapes and what they
   cost, the claim on the strip, the shortfall, the pair of articles, the gauge going past
   its rule, the airplane you actually board, and the rule page that closes the episode. */

const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const Ep8: React.FC = () => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const sec = useSec();
  const wide = W > H;
  const capOff = L.captions === false;

  const idx = Math.max(0, BEATS8.findIndex((b, i) => sec >= b.s && sec <= b.e) >= 0
    ? BEATS8.findIndex((b) => sec >= b.s && sec <= b.e)
    : BEATS8.reduce((acc, b, i) => (sec >= b.s ? i : acc), 0));
  const beat = BEATS8[idx];

  const drift = Math.sin(sec * 0.24) * 5;
  const v = VALUES[beat.pattern] ?? VALUES.P1;

  /* P2 and P6 are the night wide and the side elevation, so they get the world: sky, moon
     on the breath, ground under the aircraft. P3 sits on the lit diagram surface and P5 is
     near black, which is why those two carry no world at all. */
  const world = beat.pattern === "P2" || beat.pattern === "P6";

  const scene = (() => {
    switch (beat.scene) {
      case "square":
        return <Square start={beat.s} />;
      case "trade":
        return <Trade start={beat.s} />;
      case "seventy":
        return <Seventy start={beat.s} />;
      case "breath":
        return <Breath />;
      case "claim":
        return <Claim start={beat.s} />;
      case "claimrig":
        return <Claim start={beat.s} rig />;
      case "elba":
        return <Lesson start={beat.s} mode="elba" />;
      case "naples":
        return <Lesson start={beat.s} mode="naples" />;
      case "lesson":
        return <Lesson start={beat.s} mode="lesson" />;
      case "fair":
        return <Pair start={beat.s} stamp={false} />;
      case "over":
        /* the needle has to be past the rule mark by the time the caption says so, and it
           reaches 2.0 inside the beat rather than on its last frame */
        return <Gauge start={beat.s - 0.55} mode="over" />;
      case "stamped":
        return <Pair start={beat.s} stamp />;
      case "inherit":
        return <Inherit start={beat.s} />;
      case "cycles":
        return <Cycles start={beat.s} />;
      case "rule":
        return <Rule start={beat.s} />;
      case "prove":
        return <Prove start={beat.s} />;
      case "close":
        return <Close start={beat.s} />;
      default:
        return null;
    }
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: v.base, overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("ep8b_min.flac")} />

      <AbsoluteFill style={{
        background: `
          radial-gradient(60% 42% at ${L.light.keyX}% ${L.light.keyY}%, ${rgba(theme.hero, L.light.keyWarm)} 0%, ${rgba(theme.hero, 0)} 62%),
          radial-gradient(70% 50% at ${L.light.fillX}% ${L.light.fillY}%, ${rgba(theme.cool, L.light.fillCool)} 0%, ${rgba(theme.cool, 0)} 68%),
          radial-gradient(120% 90% at 50% 46%, ${v.base} 0%, ${v.mid} 46%, ${v.deep} 100%)`,
      }} />

      <AbsoluteFill style={{ transform: `translateX(${drift}px)` }}>
        {world ? <Sky moon={beat.pattern === "P2"} dry={false} /> : null}
        {world ? <Ground /> : null}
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

      {L.captions !== false && sec >= beat.s - 0.02 && sec <= beat.e ? <Captions beat={beat} /> : null}
    </AbsoluteFill>
  );
};

export const EP8_END = END8;
