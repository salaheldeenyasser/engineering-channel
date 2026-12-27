import React from "react";
import { Composition, registerRoot } from "remotion";
import { LookProvider } from "../theme";
import lookB4 from "../looks/b4.json";
import lookB4W from "../looks/b4w.json";
import { Ep4 } from "./Ep4";

/* Minute 4's own entry point.
   src/Root.tsx is the shared entry and six minutes are being built against it in parallel,
   so this minute registers here instead of editing the same lines of a file the other
   minutes are also editing. Rendering:

     npx remotion render src/ep4/root4.tsx Ep4     out/m4_portrait.mp4
     npx remotion render src/ep4/root4.tsx Ep4Wide out/m4_wide.mp4

   When the parallel builds land, the two compositions below are the block to paste into
   src/Root.tsx, and this file can go. */

const Portrait: React.FC = () => (
  <LookProvider look={lookB4 as unknown as typeof lookB4W}>
    <Ep4 />
  </LookProvider>
);

const Wide: React.FC = () => (
  <LookProvider look={lookB4W as unknown as typeof lookB4W}>
    <Ep4 />
  </LookProvider>
);

const Root4: React.FC = () => (
  <>
    <Composition id="Ep4" component={Portrait} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="Ep4Wide" component={Wide} durationInFrames={1800} fps={30} width={1920} height={1080} />
  </>
);

registerRoot(Root4);
