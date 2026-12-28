import React from "react";
import { Composition } from "remotion";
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
import { Ep5 } from "./ep5/Ep5";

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

const Minute: React.FC = () => (
  <LookProvider look={lookB4 as unknown as typeof lookA}>
    <Ep1 />
  </LookProvider>
);

// The episode is 1920x1080 landscape; 1080x1920 is the shorts format. One set of
// components renders both, and every per-format number lives in its look file.
const MinuteWide: React.FC = () => (
  <LookProvider look={lookB4W as unknown as typeof lookA}>
    <Ep1 />
  </LookProvider>
);

const Minute2: React.FC = () => (
  <LookProvider look={lookB4 as unknown as typeof lookA}>
    <Ep2 />
  </LookProvider>
);

const Minute3: React.FC = () => (
  <LookProvider look={lookB4 as unknown as typeof lookA}>
    <Ep3 />
  </LookProvider>
);

const Minute3Wide: React.FC = () => (
  <LookProvider look={lookB4W as unknown as typeof lookA}>
    <Ep3 />
  </LookProvider>
);

const Minute5: React.FC = () => (
  <LookProvider look={lookB4 as unknown as typeof lookA}>
    <Ep5 />
  </LookProvider>
);

const Minute5Wide: React.FC = () => (
  <LookProvider look={lookB4W as unknown as typeof lookA}>
    <Ep5 />
  </LookProvider>
);

const Minute2Wide: React.FC = () => (
  <LookProvider look={lookB4W as unknown as typeof lookA}>
    <Ep2 />
  </LookProvider>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Proof" component={A} durationInFrames={840} fps={30} width={1080} height={1920} />
    <Composition id="ProofB" component={B} durationInFrames={840} fps={30} width={1080} height={1920} />
    <Composition id="ProofB2" component={B2} durationInFrames={840} fps={30} width={1080} height={1920} />
    <Composition id="Ep1" component={Minute} durationInFrames={1816} fps={30} width={1080} height={1920} />
    <Composition id="Ep1Wide" component={MinuteWide} durationInFrames={1816} fps={30} width={1920} height={1080} />
    <Composition id="Ep2" component={Minute2} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="Ep2Wide" component={Minute2Wide} durationInFrames={1800} fps={30} width={1920} height={1080} />
    <Composition id="Ep3" component={Minute3} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="Ep5" component={Minute5} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="Ep5Wide" component={Minute5Wide} durationInFrames={1800} fps={30} width={1920} height={1080} />
    <Composition id="Ep3Wide" component={Minute3Wide} durationInFrames={1800} fps={30} width={1920} height={1080} />
    <Composition id="ProofB4" component={B4} durationInFrames={840} fps={30} width={1080} height={1920} />
  </>
);
