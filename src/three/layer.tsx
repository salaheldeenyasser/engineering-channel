// The Three.js layer: one wrapper that puts a WebGL scene inside a Remotion composition,
// driven entirely by the frame number.
//
// The contract, in one sentence: a scene is `setup` once and `update` per frame, both pure
// functions of the frame, and the wrapper draws the result synchronously before Remotion
// screenshots the page.
//
// Why it is written this way:
//
// - No requestAnimationFrame, no THREE.Clock, no Date.now. The frame from `useCurrentFrame`
//   is the only clock. Rendering frame 412 twice, in two processes, on two machines, gives
//   the same pixels, which is what lets a 3D shot be re-rendered as a chunk like any other.
// - The draw happens in a layout effect that runs on every React commit, i.e. on every frame
//   change, before the browser paints. Remotion screenshots after the paint, so the canvas
//   already holds the frame it is being asked for.
// - `preserveDrawingBuffer: true` keeps the drawing buffer readable after the draw, so the
//   capture never comes back empty, and the context is finished (`gl.finish()`) so the
//   pipeline is complete before the capture rather than racing it.
// - `setPixelRatio(1)` and `setSize(width, height, false)` pin the drawing buffer to the
//   composition's exact pixel size. Device pixel ratio is machine state; it must not reach
//   the output.
// - The renderer is disposed and the context released on unmount. A renderer that seeks
//   through a long shot mounts this component over and over, and leaked WebGL contexts are
//   what make a headless render die halfway.

import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import * as THREE from "three";
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from "remotion";
import {useLook} from "../theme";
import type {Look} from "../theme";

export type Format = "portrait" | "wide";

/** Everything a scene may read about the current frame. The frame number is the only clock. */
export type ThreeFrame = {
  /** Frame inside this layer's own timeline. */
  frame: number;
  fps: number;
  durationInFrames: number;
  /** frame / fps, in seconds. */
  t: number;
  /** 0 at the first frame, 1 at the last. */
  progress: number;
  format: Format;
  width: number;
  height: number;
};

/** What a scene is given once, at setup, and again on every update. */
export type SceneContext = {
  THREE: typeof THREE;
  look: Look;
  format: Format;
  wide: boolean;
  width: number;
  height: number;
};

export type ThreeSceneHandle = {
  scene: THREE.Scene;
  camera: THREE.Camera;
  /** Anything the scene allocated and must release: geometries, materials, textures. */
  dispose?: () => void;
};

export type ThreeSceneDef<H extends ThreeSceneHandle = ThreeSceneHandle> = {
  id: string;
  /** Length of the shot this scene is written for. Used by `defineScene`'s registration. */
  durationInFrames?: number;
  fps?: number;
  /** WebGL context options. `antialias` defaults to true; turn it off for speed on a CPU rasteriser. */
  renderer?: Omit<THREE.WebGLRendererParameters, "canvas">;
  /** Build the scene. Called once per mounted canvas. Must not read the clock. */
  setup: (ctx: SceneContext) => H;
  /** Move the scene to this frame. Pure: the same frame in gives the same scene out. */
  update: (handle: H, frame: ThreeFrame, ctx: SceneContext) => void;
};

const frameState = (
  frame: number,
  fps: number,
  durationInFrames: number,
  width: number,
  height: number,
  format: Format,
): ThreeFrame => ({
  frame,
  fps,
  durationInFrames,
  t: frame / fps,
  progress: durationInFrames > 1 ? frame / (durationInFrames - 1) : 0,
  format,
  width,
  height,
});

export const ThreeLayer = <H extends ThreeSceneHandle>({
  def,
  format,
  style,
}: {
  def: ThreeSceneDef<H>;
  format?: Format;
  style?: React.CSSProperties;
}) => {
  const {width, height, fps, durationInFrames} = useVideoConfig();
  const look = useLook();
  const frame = useCurrentFrame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const handleRef = useRef<H | null>(null);

  // The format comes from the composition's own size, not from a prop, so a portrait
  // registration can never silently render the wide framing.
  const actualFormat: Format = width > height ? "wide" : "portrait";
  if (format && format !== actualFormat && typeof console !== "undefined") {
    console.warn(`three:${def.id}: registered as ${format} but the composition is ${width}x${height}; using ${actualFormat}.`);
  }

  const ctx = useMemo<SceneContext>(
    () => ({THREE, look, format: actualFormat, wide: actualFormat === "wide", width, height}),
    [look, actualFormat, width, height],
  );

  // Hold the render open until the first frame is actually on the canvas: shader
  // compilation under a CPU rasteriser is slow enough to lose the first capture.
  const [gate] = useState(() => delayRender(`three:${def.id}: first draw`));
  const gateOpen = useRef(false);
  const open = () => {
    if (gateOpen.current) return;
    gateOpen.current = true;
    continueRender(gate);
  };
  useEffect(() => open, []);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      open();
      return;
    }
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
      ...def.renderer,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(new THREE.Color(look.L.palette.base), 1);
    // The layer owns the clock. Nothing else may start a loop.
    renderer.setAnimationLoop(null);

    const onLost = (e: Event) => {
      e.preventDefault();
      console.warn(`three:${def.id}: WebGL context lost`);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    rendererRef.current = renderer;
    handleRef.current = def.setup(ctx);

    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      handleRef.current?.dispose?.();
      handleRef.current = null;
      renderer.setAnimationLoop(null);
      renderer.dispose();
      renderer.forceContextLoss();
      rendererRef.current = null;
    };
  }, [ctx, def, width, height, look]);

  // Runs on every commit, i.e. on every frame change, before paint.
  useLayoutEffect(() => {
    const renderer = rendererRef.current;
    const handle = handleRef.current;
    if (!renderer || !handle) return;
    const state = frameState(frame, fps, durationInFrames, width, height, actualFormat);
    def.update(handle, state, ctx);
    renderer.render(handle.scene, handle.camera);
    renderer.getContext().finish();
    open();
  });

  return (
    <AbsoluteFill style={{backgroundColor: look.L.palette.base, ...style}}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{display: "block", width: "100%", height: "100%"}}
      />
    </AbsoluteFill>
  );
};

export type ThreeScene<H extends ThreeSceneHandle = ThreeSceneHandle> = {
  id: string;
  def: ThreeSceneDef<H>;
  durationInFrames: number;
  fps: number;
  /** One component for either format: the composition's own size decides the framing. */
  Component: React.FC<{format?: Format}>;
  Portrait: React.FC;
  Wide: React.FC;
};

/**
 * Turn a scene definition into composition-ready components.
 *
 *   const atrium = defineScene({id: "atrium", durationInFrames: 90, setup, update});
 *   <Composition component={atrium.Portrait} .../>   // 1080x1920
 *   <Composition component={atrium.Wide} .../>       // 1920x1080
 *
 * The same definition serves both: the scene reads `ctx.wide` and composes its own framing
 * for each, rather than being scaled or cropped from the other.
 */
export const defineScene = <H extends ThreeSceneHandle>(def: ThreeSceneDef<H>): ThreeScene<H> => {
  const Component: React.FC<{format?: Format}> = ({format}) => <ThreeLayer def={def} format={format} />;
  return {
    id: def.id,
    def,
    durationInFrames: def.durationInFrames ?? 90,
    fps: def.fps ?? 30,
    Component,
    Portrait: () => <Component format="portrait" />,
    Wide: () => <Component format="wide" />,
  };
};
