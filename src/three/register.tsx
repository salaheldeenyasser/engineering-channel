// Registering a scene: two compositions, one per format, from one definition.
//
// The episode's shell wraps every composition in a LookProvider with that format's look
// file (lookB4 for 1080x1920, lookB4W for 1920x1080). A three scene needs the same wrapper,
// because it reads its palette from the look like every 2D component does.

import React from "react";
import {Composition} from "remotion";
import {LookProvider} from "../theme";
import type {LookJson} from "../theme";
import lookB4 from "../looks/b4.json";
import lookB4W from "../looks/b4w.json";
import type {ThreeScene} from "./layer";

const PORTRAIT = {width: 1080, height: 1920};
const WIDE = {width: 1920, height: 1080};

// Component identity must survive a re-render of the root, or Remotion remounts the
// composition and every canvas is rebuilt. One wrapper per (id, look) is enough.
const wrappers = new Map<string, React.FC>();

const withLook = (key: string, look: LookJson, C: React.FC): React.FC => {
  const hit = wrappers.get(key);
  if (hit) return hit;
  const Wrapped: React.FC = () => (
    <LookProvider look={look}>
      <C />
    </LookProvider>
  );
  wrappers.set(key, Wrapped);
  return Wrapped;
};

/** Anything shaped like a scene: a `defineScene` result, or a custom pair of components. */
export type Registerable = Pick<ThreeScene<any>, "id" | "durationInFrames" | "fps" | "Portrait" | "Wide">;

export type RegisterOptions = {
  /** Composition id. The wide one is `<id>Wide`. Defaults to `Three` + the scene id. */
  id?: string;
  durationInFrames?: number;
  fps?: number;
  /** Override the look files. Default: the episode's own portrait and landscape looks. */
  looks?: {portrait?: LookJson; wide?: LookJson};
};

/**
 * `{threeCompositions(atrium, {id: "ThreeDemo"})}` in Root.tsx registers
 * `ThreeDemo` (1080x1920) and `ThreeDemoWide` (1920x1080).
 */
export const threeCompositions = (scene: Registerable, opts: RegisterOptions = {}): React.ReactElement => {
  const id = opts.id ?? `Three${scene.id.charAt(0).toUpperCase()}${scene.id.slice(1)}`;
  const durationInFrames = opts.durationInFrames ?? scene.durationInFrames;
  const fps = opts.fps ?? scene.fps;
  const portraitLook = (opts.looks?.portrait ?? lookB4) as unknown as LookJson;
  const wideLook = (opts.looks?.wide ?? lookB4W) as unknown as LookJson;

  return (
    <>
      <Composition
        id={id}
        component={withLook(`${id}:p`, portraitLook, scene.Portrait)}
        durationInFrames={durationInFrames}
        fps={fps}
        width={PORTRAIT.width}
        height={PORTRAIT.height}
      />
      <Composition
        id={`${id}Wide`}
        component={withLook(`${id}:w`, wideLook, scene.Wide)}
        durationInFrames={durationInFrames}
        fps={fps}
        width={WIDE.width}
        height={WIDE.height}
      />
    </>
  );
};
