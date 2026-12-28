import React from "react";
import { Composition } from "remotion";
import { LookProvider } from "../theme";
import lookA from "../look.json";
import lookB4 from "../looks/b4.json";
import lookB4W from "../looks/b4w.json";
import { Ep7 } from "./Ep7";

/* ---------- minute 7's own entry file ----------
   src/Root.tsx is edited by several agents at once, so this minute registers its own
   compositions here and renders from `src/ep7/root7.tsx`. Nothing else is needed now.

   To fold minute 7 into the shared root later, paste these two wrappers and two
   compositions into src/Root.tsx (with the Ep7 import added beside the others):

     const Minute7: React.FC = () => (
       <LookProvider look={lookB4 as unknown as typeof lookA}>
         <Ep7 />
       </LookProvider>
     );

     const Minute7Wide: React.FC = () => (
       <LookProvider look={lookB4W as unknown as typeof lookA}>
         <Ep7 />
       </LookProvider>
     );

     <Composition id="Ep7" component={Minute7} durationInFrames={1800} fps={30} width={1080} height={1920} />
     <Composition id="Ep7Wide" component={Minute7Wide} durationInFrames={1800} fps={30} width={1920} height={1080} />
*/

const Minute7: React.FC = () => (
  <LookProvider look={lookB4 as unknown as typeof lookA}>
    <Ep7 />
  </LookProvider>
);

const Minute7Wide: React.FC = () => (
  <LookProvider look={lookB4W as unknown as typeof lookA}>
    <Ep7 />
  </LookProvider>
);

export const RemotionRoot7: React.FC = () => (
  <>
    <Composition id="Ep7" component={Minute7} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="Ep7Wide" component={Minute7Wide} durationInFrames={1800} fps={30} width={1920} height={1080} />
  </>
);
