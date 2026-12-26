import React from "react";
import { Composition } from "remotion";
import { Cabin } from "./scenes/Cabin";
import { LookProvider } from "./theme";
import lookA from "./look.json";
import lookB from "./looks/b.json";
import lookB2 from "./looks/b2.json";
import lookB4 from "./looks/b4.json";
import { Ep1 } from "./ep1/Ep1";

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

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Proof" component={A} durationInFrames={840} fps={30} width={1080} height={1920} />
    <Composition id="ProofB" component={B} durationInFrames={840} fps={30} width={1080} height={1920} />
    <Composition id="ProofB2" component={B2} durationInFrames={840} fps={30} width={1080} height={1920} />
    <Composition id="Ep1" component={Minute} durationInFrames={1816} fps={30} width={1080} height={1920} />
    <Composition id="ProofB4" component={B4} durationInFrames={840} fps={30} width={1080} height={1920} />
  </>
);
