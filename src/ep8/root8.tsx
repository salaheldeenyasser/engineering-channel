import React from "react";
import { Composition, registerRoot } from "remotion";
import { LookProvider } from "../theme";
import lookB4 from "../looks/b4.json";
import lookB4W from "../looks/b4w.json";
import { Ep8 } from "./Ep8";

/* Minute 8 registers its own compositions. Other minutes are being built in parallel and
   src/Root.tsx is being edited by them, so this entry file keeps minute 8 off that file.
   When Root.tsx is safe to touch, these two lines are all it needs:

     import { Ep8 } from "./ep8/Ep8";
     const Minute8: React.FC = () => (
       <LookProvider look={lookB4 as unknown as typeof lookA}><Ep8 /></LookProvider>
     );
     const Minute8Wide: React.FC = () => (
       <LookProvider look={lookB4W as unknown as typeof lookA}><Ep8 /></LookProvider>
     );
     <Composition id="Ep8" component={Minute8} durationInFrames={1800} fps={30} width={1080} height={1920} />
     <Composition id="Ep8Wide" component={Minute8Wide} durationInFrames={1800} fps={30} width={1920} height={1080} />
*/

const Minute8: React.FC = () => (
  <LookProvider look={lookB4 as unknown as typeof lookB4W}>
    <Ep8 />
  </LookProvider>
);

const Minute8Wide: React.FC = () => (
  <LookProvider look={lookB4W as unknown as typeof lookB4W}>
    <Ep8 />
  </LookProvider>
);

export const Root8: React.FC = () => (
  <>
    <Composition id="Ep8" component={Minute8} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="Ep8Wide" component={Minute8Wide} durationInFrames={1800} fps={30} width={1920} height={1080} />
  </>
);

registerRoot(Root8);
