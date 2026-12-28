import React from "react";
import { Composition, Series } from "remotion";
import { Cabin } from "./scenes/Cabin";
import { LookProvider } from "./theme";
import lookA from "./look.json";
import lookB from "./looks/b.json";
import lookB2 from "./looks/b2.json";
import lookB4 from "./looks/b4.json";
import lookB4W from "./looks/b4w.json";
import { Ep1 } from "./ep1/Ep1";
import { Ep2 } from "./ep2/Ep2";
import { Ep3 } from "./ep3/Ep3";
import { Ep4 } from "./ep4/Ep4";
import { Ep5 } from "./ep5/Ep5";
import { Ep6 } from "./ep6/Ep6";
import { Ep7 } from "./ep7/Ep7";
import { Ep8 } from "./ep8/Ep8";
import { threeCompositions } from "./three";
import { threeDemo } from "./three/ThreeDemo";

const A: React.FC = () => (
  <LookProvider look={lookA}>
    <Cabin />
  </LookProvider>
);

const B: React.FC = () => (
  <LookProvider look={lookB as unknown as typeof lookA}>
    <Cabin />
  </LookProvider>
);

const B2: React.FC = () => (
  <LookProvider look={lookB2 as unknown as typeof lookA}>
    <Cabin />
  </LookProvider>
);

const B4: React.FC = () => (
  <LookProvider look={lookB4 as unknown as typeof lookA}>
    <Cabin />
  </LookProvider>
);

/* ---------- the episode ----------
   Eight one-minute builds, each written against the same kit, the same beats file
   convention and the same two look files: lookB4 is the 1080x1920 portrait cut and
   lookB4W is the 1920x1080 landscape cut. One set of components renders both, so every
   minute is registered twice, once per format, and the whole episode is registered once
   per format as a Series of the eight minutes in order.

   The frame counts are the delivered cuts, not 1800 flat: minute 1 is the 60.000 s
   assembly (1800), minutes 2 to 7 are 1800 each, and minute 8 is its 64.52 s cut (1936),
   so the episode is 14,536 frames, 484.5 s at 30 fps. */

type Minute = { id: string; frames: number; Component: React.FC<any> };

const MINUTES: Minute[] = [
  { id: "Ep1", frames: 1800, Component: Ep1 },
  { id: "Ep2", frames: 1800, Component: Ep2 },
  { id: "Ep3", frames: 1800, Component: Ep3 },
  { id: "Ep4", frames: 1800, Component: Ep4 },
  { id: "Ep5", frames: 1800, Component: Ep5 },
  { id: "Ep6", frames: 1800, Component: Ep6 },
  { id: "Ep7", frames: 1800, Component: Ep7 },
  { id: "Ep8", frames: 1936, Component: Ep8 },
];

const inPortrait = (C: React.FC<any>): React.FC => () => (
  <LookProvider look={lookB4 as unknown as typeof lookA}>
    <C />
  </LookProvider>
);

const inLandscape = (C: React.FC<any>): React.FC => () => (
  <LookProvider look={lookB4W as unknown as typeof lookA}>
    <C />
  </LookProvider>
);

const PORTRAIT: Minute[] = MINUTES.map((m) => ({ ...m, Component: inPortrait(m.Component) }));
const LANDSCAPE: Minute[] = MINUTES.map((m) => ({ ...m, Component: inLandscape(m.Component) }));

const EightMinutes: React.FC = () => (
  <Series>
    {MINUTES.map(({ id, frames, Component }) => (
      <Series.Sequence key={id} durationInFrames={frames}>
        <Component />
      </Series.Sequence>
    ))}
  </Series>
);

const Episode: React.FC = () => (
  <LookProvider look={lookB4 as unknown as typeof lookA}>
    <EightMinutes />
  </LookProvider>
);

const EpisodeWide: React.FC = () => (
  <LookProvider look={lookB4W as unknown as typeof lookA}>
    <EightMinutes />
  </LookProvider>
);

const EPISODE_FRAMES = MINUTES.reduce((n, m) => n + m.frames, 0);

export const RemotionRoot: React.FC = () => (
  <>
    {PORTRAIT.map(({ id, frames, Component }) => (
      <Composition
        key={id}
        id={id}
        component={Component}
        durationInFrames={frames}
        fps={30}
        width={1080}
        height={1920}
      />
    ))}
    {LANDSCAPE.map(({ id, frames, Component }) => (
      <Composition
        key={`${id}Wide`}
        id={`${id}Wide`}
        component={Component}
        durationInFrames={frames}
        fps={30}
        width={1920}
        height={1080}
      />
    ))}
    <Composition
      id="Episode"
      component={Episode}
      durationInFrames={EPISODE_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="EpisodeWide"
      component={EpisodeWide}
      durationInFrames={EPISODE_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition id="Proof" component={A} durationInFrames={840} fps={30} width={1080} height={1920} />
    <Composition id="ProofB" component={B} durationInFrames={840} fps={30} width={1080} height={1920} />
    <Composition id="ProofB2" component={B2} durationInFrames={840} fps={30} width={1080} height={1920} />
    <Composition id="ProofB4" component={B4} durationInFrames={840} fps={30} width={1080} height={1920} />

    {/* The Three.js layer's worked example: the atrium in depth, both formats, from one
        scene definition. It is a capability demo, not a minute: no episode composition
        uses it, so episode 1 and the minutes in progress are untouched. */}
    {threeCompositions(threeDemo, { id: "ThreeDemo" })}
  </>
);
