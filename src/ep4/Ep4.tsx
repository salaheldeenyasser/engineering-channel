import React from "react";
import { AbsoluteFill, Audio, useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import { useLook } from "../theme";
import { BEATS4, END4 } from "./beats4";
import { Band, Captions, DiagramGround, Fonts, Grade, Ground, Sky, VALUES, ValueLayer, useCanvas, rgba } from "../ep1/kit";
import { DateCard } from "../ep3/Frames3";
import { ClimbStrip, Count43, Gust, NightHold, RadioTrace, RegCard, StormBreak, YearPair } from "./Frames4";
import { FleetBack, Grounded, Naples, NoFault, Route2, Seabed } from "./Frames4b";

/* ---------- minute 4 ----------
   Same shell as minutes 1, 2 and 3: the night, the two lights, the ground, the band, the
   grade and the caption engine are shared, so the four minutes are one film. What is new
   here is the set of frames the fourth minute needs: the year between two dates, the storm
   the first Comet climbs into, the counts, the altitude and the clock that say where the
   second one was, the radio that stops, the grounded fleet, the seabed search and the
   route that ends off Naples. */

const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const Ep4: React.FC = () => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const sec = useSec();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const idx = Math.max(0, BEATS4.findIndex((b, i) => sec >= b.s && sec <= b.e) >= 0
    ? BEATS4.findIndex((b) => sec >= b.s && sec <= b.e)
    : BEATS4.reduce((acc, b, i) => (sec >= b.s ? i : acc), 0));
  const beat = BEATS4[idx];
  const local = sec - beat.s;

  const drift = Math.sin(sec * 0.24) * 5;
  const wide = W > H;
  const capOff = L.captions === false;

  const v = VALUES[beat.pattern] ?? VALUES.P1;

  const scene = (() => {
    switch (beat.scene) {
      case "better":
        /* minute 3's closing date card, carried across the 3:00 seam so the cut has no jump */
        return <DateCard start={-3.08} />;
      case "yearpair":
        return <YearPair start={beat.s} />;
      case "storm":
        return <StormBreak start={beat.s} />;
      case "count43":
        return <Count43 start={beat.s} />;
      case "gust":
        return <Gust start={beat.s} />;
      case "night":
        return <NightHold start={beat.s} />;
      case "reg":
        return <RegCard start={beat.s} kicker="10 JANUARY 1954" reg="G-ALYP" from="ROME" to="LONDON" />;
      case "climb":
        return <ClimbStrip start={beat.s} />;
      case "radio":
        return <RadioTrace start={beat.s} />;
      case "grounded":
        return <Grounded start={beat.s} />;
      case "seabed":
        return <Seabed start={beat.s} />;
      case "nofault":
        return <NoFault start={beat.s} />;
      case "fleetback":
        return <FleetBack start={beat.s} />;
      case "reg2":
        return <RegCard start={beat.s} kicker="8 APRIL 1954" reg="G-ALYY" />;
      case "route2":
        return <Route2 start={beat.s} />;
      case "naples":
        return <Naples start={beat.s} />;
      default:
        return null;
    }
  })();

  /* the night is drawn only in the wide cut, as in minutes 2 and 3: in the portrait frame a
     full-bleed horizon and its rain streaks run to the edge of the frame, and the measurement
     reads that as ink at 0 px. The one pattern that is an empty place (P2) brings its own
     moon and its own floor inside the margins instead. */
  const skyOn = wide;

  return (
    <AbsoluteFill style={{ backgroundColor: v.base, overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("ep4_min.flac")} />

      <AbsoluteFill style={{
        background: `
          radial-gradient(60% 42% at ${L.light.keyX}% ${L.light.keyY}%, ${rgba(theme.hero, L.light.keyWarm)} 0%, ${rgba(theme.hero, 0)} 62%),
          radial-gradient(70% 50% at ${L.light.fillX}% ${L.light.fillY}%, ${rgba(theme.cool, L.light.fillCool)} 0%, ${rgba(theme.cool, 0)} 68%),
          radial-gradient(120% 90% at 50% 46%, ${v.base} 0%, ${v.mid} 46%, ${v.deep} 100%)`,
      }} />

      <AbsoluteFill style={{ transform: `translateX(${drift}px)` }}>
        {skyOn ? <Sky moon={beat.pattern === "P2"} dry={false} /> : null}
        {skyOn ? <Ground /> : null}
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

export const EP4_END = END4;
