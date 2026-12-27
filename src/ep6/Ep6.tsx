import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useLook } from "../theme";
import { BEATS6, END6 } from "./beats6";
import { Band, Captions, DiagramGround, Fonts, Grade, Ground, Sky, VALUES, ValueLayer, useCanvas, rgba } from "../ep1/kit";
import {
  CornerJam, Doubler, EdgeCrowd, EvenRing, FixMarks, MorphRect, OvalRow, PageRise,
  RadiusPiles, RadiusSkin, RingSpread, RoundHole, RoundedToday, RuleLine, SheetDetour,
  SheetLoad, SheetPunch, StressThree, ThreeCard, TwoCabins,
} from "./Frames6";

/* ---------- minute 6 ----------
   Same shell as minutes 1 to 3: the night, the two lights, the ground, the band, the grade
   and the caption engine are shared, so the six minutes are one film. What is new here is
   the set of frames the sixth minute needs: one sheet of metal with a hole in it, the hole
   changing shape, and the page the rule is written on. */

const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const Ep6: React.FC = () => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const sec = useSec();
  const wide = W > H;
  const capOff = L.captions === false;

  const idx = Math.max(0, BEATS6.findIndex((b) => sec >= b.s && sec <= b.e) >= 0
    ? BEATS6.findIndex((b) => sec >= b.s && sec <= b.e)
    : BEATS6.reduce((acc, b, i) => (sec >= b.s ? i : acc), 0));
  const beat = BEATS6[idx];

  const drift = Math.sin(sec * 0.24) * 5;
  const v = VALUES[beat.pattern] ?? VALUES.P1;

  const scene = (() => {
    switch (beat.scene) {
      case "sheetload":
        return <SheetLoad start={beat.s} />;
      case "punch":
        return <SheetPunch start={beat.s} />;
      case "detour":
        return <SheetDetour start={beat.s} />;
      case "crowd":
        return <EdgeCrowd start={beat.s} />;
      case "round":
        return <RoundHole start={beat.s} />;
      case "three":
        return <StressThree start={beat.s} />;
      case "threecard":
        return <ThreeCard start={beat.s} />;
      case "geometry":
        return <EvenRing start={beat.s} />;
      case "morph":
        return <MorphRect start={beat.s} />;
      case "jam":
        return <CornerJam start={beat.s} />;
      case "piles":
        return <RadiusPiles start={beat.s} />;
      case "fixes":
        return <FixMarks start={beat.s} />;
      case "radius":
        return <RadiusSkin start={beat.s} />;
      case "doubler":
        return <Doubler start={beat.s} />;
      case "spread":
        return <RingSpread start={beat.s} />;
      case "oval":
        return <OvalRow start={beat.s} />;
      case "today":
        return <RoundedToday start={beat.s} />;
      case "page":
        return <PageRise start={beat.s} />;
      case "rule":
        return <RuleLine start={beat.s} />;
      case "cabins":
        return <TwoCabins start={beat.s} />;
      default:
        return null;
    }
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: v.base, overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("ep6_min.flac")} />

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

      {L.captions !== false && sec >= beat.s - 0.02 && sec <= beat.e ? <Captions beat={beat} /> : null}
    </AbsoluteFill>
  );
};

export const EP6_END = END6;
