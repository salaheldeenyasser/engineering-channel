// The demo composition: the atrium scene inside the episode's own shell.
//
// The point of this file is to show the whole stack working together, not just the canvas:
// the scene sits under the same grade, the same fonts and the same caption placement the
// two-dimensional minutes use, so a 3D shot drops into the series without a second look.

import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";
import {Fonts, Grade, rgba, useCanvas} from "../ep1/kit";
import {useLook} from "../theme";
import type {Format} from "./layer";
import {atrium} from "./scenes/atrium";

const Title: React.FC = () => {
  const {W} = useCanvas();
  const {L, theme} = useLook();
  const frame = useCurrentFrame();
  const t = L.type;

  // frame-driven, like everything else: no CSS transition, no clock
  const line1 = interpolate(frame, [0, 12], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const line2 = interpolate(frame, [6, 20], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const rise = (p: number) => (1 - p) * 0.02 * W;

  return (
    <AbsoluteFill style={{pointerEvents: "none"}}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: t.captionTop,
          textAlign: "center",
          fontFamily: t.capX,
          lineHeight: 1.04,
          letterSpacing: "-0.02em",
        }}
      >
        <div
          style={{
            fontSize: t.captionSize,
            color: theme.cream,
            opacity: line1,
            transform: `translateY(${rise(line1)}px)`,
          }}
        >
          THE ATRIUM
        </div>
        <div
          style={{
            fontSize: t.heroSize * 1.12,
            color: theme.hero,
            opacity: line2,
            transform: `translateY(${rise(line2)}px)`,
            textShadow: `0 0 48px ${rgba(theme.hero, 0.32)}`,
          }}
        >
          1981
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Demo: React.FC<{format?: Format}> = ({format}) => (
  <AbsoluteFill style={{backgroundColor: "#080305"}}>
    <Fonts />
    <atrium.Component format={format} />
    <Grade />
    <Title />
  </AbsoluteFill>
);

/** Both formats, one definition. Registered by `threeCompositions` in Root.tsx. */
export const threeDemo = {
  id: "threeDemo",
  durationInFrames: 60,
  fps: 30,
  Portrait: () => <Demo format="portrait" />,
  Wide: () => <Demo format="wide" />,
};
