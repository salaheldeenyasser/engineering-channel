import React from "react";
import { AbsoluteFill, Audio, useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import { useLook } from "../theme";
import { BEATS7, END7 } from "./beats7";
import { Band, Captions, DiagramGround, Fonts, Grade, Ground, Sky, VALUES, ValueLayer, useCanvas, rgba } from "../ep1/kit";
import { DetailWindow } from "../ep1/Detail";
import { Date1956, HoleLabel, HolePane, Outline, Panes } from "./Frames7";

/* ---------- minute 7 ----------
   Same shell as minutes 1, 2 and 3: the night, the two lights, the ground, the band, the
   grade and the caption engine are shared, so the minutes are one film. What is new here
   is the passage itself: the window in section with its two panes and the gap between
   them, the breather hole at close detail, and the shape the whole episode is about. */

const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const Ep7: React.FC<{ muteAudio?: boolean }> = ({ muteAudio }) => {
  const { W, H } = useCanvas();
  const { theme, L } = useLook();
  const sec = useSec();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const idx = Math.max(0, BEATS7.findIndex((b, i) => sec >= b.s && sec <= b.e) >= 0
    ? BEATS7.findIndex((b) => sec >= b.s && sec <= b.e)
    : BEATS7.reduce((acc, b, i) => (sec >= b.s ? i : acc), 0));
  const beat = BEATS7[idx];

  const drift = Math.sin(sec * 0.24) * 5;
  const wide = W > H;
  const capOff = L.captions === false;

  const v = VALUES[beat.pattern] ?? VALUES.P1;

  const scene = (() => {
    switch (beat.scene) {
      case "date1956":
        return <Date1956 start={beat.s} />;
      case "window":
        /* the same component that opened the episode, so the return is a real return;
           portrait pushes it in, because a 16:9 drawing of the window is small on a phone */
        return (
          <AbsoluteFill style={{ transform: wide ? undefined : "scale(1.34)", transformOrigin: "50% 44%" }}>
            <DetailWindow start={beat.s - 0.2} />
          </AbsoluteFill>
        );
      case "twopanes":
        return <Panes start={beat.s} mode="one" />;
      case "gap":
        return <Panes start={beat.s} mode="gap" />;
      case "load":
        return <Panes start={beat.s} mode="load" />;
      case "fail":
        return <Panes start={beat.s} mode="fail" />;
      case "hole":
        return <HolePane start={beat.s} mode="hole" />;
      case "tip":
        return <HolePane start={beat.s} mode="tip" />;
      case "label":
        return <HoleLabel start={beat.s} />;
      case "leak":
        return <Panes start={beat.s} mode="leak" />;
      case "shift":
        return <Panes start={beat.s} mode="shift" />;
      case "slack":
        return <Panes start={beat.s} mode="slack" />;
      case "moist":
        return <HolePane start={beat.s} mode="moist" />;
      case "finger":
        return <HolePane start={beat.s} mode="finger" />;
      case "outward":
        return <Panes start={beat.s} mode="outward" />;
      case "reverse":
        return <Panes start={beat.s} mode="reverse" />;
      case "fill":
        return <Panes start={beat.s} mode="fill" />;
      case "outline":
        return <Outline start={beat.s} mode="draw" />;
      case "settle":
        return <Outline start={beat.s} mode="settle" />;
      case "waste":
        return <Outline start={beat.s} mode="waste" />;
      default:
        return null;
    }
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: v.base, overflow: "hidden" }}>
      <Fonts />
      {/* the chunks render silent and the minute's own flac is muxed over them, so the
          joins carry no drift and the audio never goes through the renderer */}
      {muteAudio ? null : <Audio src={staticFile("ep7_min.flac")} />}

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

export const EP7_END = END7;
