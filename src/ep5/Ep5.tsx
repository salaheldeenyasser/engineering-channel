import React from "react";
import { AbsoluteFill, Audio, useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import { useLook } from "../theme";
import { BEATS5, END5 } from "./beats5";
import { Band, Captions, Counter, DiagramGround, Fonts, Grade, Ground, Sky, VALUES, ValueLayer, useCanvas, rgba } from "../ep1/kit";
import {
  Antenna, Burst, CertCard, CleanFuselage, GrainCrack, Match, NightHold, NoAir,
  Roof, RoofCockpit, RowStruck, SheetMetal, Stress, Tank, TearCorner, TwoWindows,
  Versions, WaterCycle,
} from "./Frames5";

/* ---------- minute 5 ----------
   Same shell as minutes 1 to 3: the night, the two lights, the ground, the band, the grade
   and the caption engine are shared, so the minutes are one film. What is new here is the
   set of frames this minute needs: the certificate and the grounded fleet, the tank, the
   water cycles and the burst, the torn corner and its match, the roof and the little
   antenna window, and the sheet of metal that closes the minute.

   The wide cut is composed for 16:9, not scaled up: every frame in Frames5.tsx carries its
   own `wide` branch with its own sizes and balance, and the scene layer is not offset or
   scaled here. */

const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const Ep5: React.FC = () => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const sec = useSec();

  const idx = Math.max(0, BEATS5.findIndex((b, i) => sec >= b.s && sec <= b.e) >= 0
    ? BEATS5.findIndex((b) => sec >= b.s && sec <= b.e)
    : BEATS5.reduce((acc, b, i) => (sec >= b.s ? i : acc), 0));
  const beat = BEATS5[idx];

  const drift = Math.sin(sec * 0.24) * 5;
  const wide = W > H;
  const v = VALUES[beat.pattern] ?? VALUES.P1;

  const scene = (() => {
    switch (beat.scene) {
      case "certificate": return <CertCard start={beat.s} />;
      case "breath": return <NightHold start={beat.s} />;
      case "clean": return <CleanFuselage start={beat.s} />;
      case "tank": return <Tank start={beat.s} />;
      case "water": return <WaterCycle start={beat.s} />;
      case "noair": return <NoAir start={beat.s} />;
      case "burst": return <Burst start={beat.s} />;
      case "tear": return <TearCorner start={beat.s} />;
      case "match": return <Match start={beat.s} />;
      case "grain": return <GrainCrack start={beat.s} />;
      case "roof": return <Roof start={beat.s} />;
      case "antenna": return <Antenna start={beat.s} />;
      case "cockpit": return <RoofCockpit start={beat.s} />;
      case "twowindows": return <TwoWindows start={beat.s} />;
      case "versions": return <Versions start={beat.s} />;
      case "rowstruck": return <RowStruck start={beat.s} />;
      case "sheet": return <SheetMetal start={beat.s} />;
      case "stress": return <Stress start={beat.s} />;
      default: return null;
    }
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: v.base, overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("ep5_min.flac")} />

      <AbsoluteFill style={{
        background: `
          radial-gradient(60% 42% at ${L.light.keyX}% ${L.light.keyY}%, ${rgba(theme.hero, L.light.keyWarm)} 0%, ${rgba(theme.hero, 0)} 62%),
          radial-gradient(70% 50% at ${L.light.fillX}% ${L.light.fillY}%, ${rgba(theme.cool, L.light.fillCool)} 0%, ${rgba(theme.cool, 0)} 68%),
          radial-gradient(120% 90% at 50% 46%, ${v.base} 0%, ${v.mid} 46%, ${v.deep} 100%)`,
      }} />

      {/* the weather is the environment, not the subject: in the wide cut it is drawn inside
          a 24 px inset so a rain streak cannot sit on the delivered frame's edge */}
      {wide ? (
        <AbsoluteFill style={{ left: 24, top: 24, right: 24, bottom: 24, overflow: "hidden", transform: `translateX(${drift}px)` }}>
          <Sky moon={false} />
          <Ground />
        </AbsoluteFill>
      ) : null}

      <AbsoluteFill style={{ transform: `translateX(${-drift}px)` }}>
        {beat.pattern === "P3" ? <DiagramGround /> : null}
        {scene}
      </AbsoluteFill>

      <ValueLayer pattern={beat.pattern} />
      <Band blades={false} />
      <Grade />

      {beat.counter !== undefined ? (
        /* the count belongs to the instrument: in the wide frame it docks in the corner of
           the frame, in the portrait frame in the corner of the column */
        <Counter value={beat.counter} label="CYCLES" pop={beat.s + (beat.scene === "burst" ? 1.95 : 1.6)}
          show={beat.s + (beat.scene === "burst" ? 1.85 : 1.45)}
          pos={wide ? { top: H * 0.045, right: W * 0.04 } : undefined} />
      ) : null}

      {L.captions !== false && sec >= beat.s - 0.02 && sec <= beat.e ? <Captions beat={beat} /> : null}
    </AbsoluteFill>
  );
};

export const EP5_END = END5;
